<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$cfg = require __DIR__ . '/api-config.php';

function respond(bool $ok, string $msg, int $code = 200): never {
    http_response_code($code);
    echo json_encode(['success' => $ok, 'message' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(false, 'Method not allowed.', 405);

$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) respond(false, 'Invalid request.', 400);

// Honeypot
if (!empty($in['website'])) respond(true, 'OK');

$clean = fn($v, int $max) => mb_substr(trim(strip_tags((string)($v ?? ''))), 0, $max);

$name     = $clean($in['name'] ?? '', 120);
$email    = $clean($in['email'] ?? '', 160);
$phone    = $clean($in['phone'] ?? '', 40);
$company  = $clean($in['company'] ?? '', 160);
$category = $clean($in['category'] ?? '', 80);
$budget   = $clean($in['budget'] ?? '', 60);
$message  = mb_substr(trim(strip_tags((string)($in['message'] ?? ''))), 0, 5000);
$quote    = !empty($in['agree']) ? 1 : 0;

if ($name === '' || $message === '') respond(false, 'Please fill in all required fields.', 422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) respond(false, 'Please enter a valid email address.', 422);
if (preg_match('/[\r\n]/', $name . $email)) respond(false, 'Invalid input.', 422);

$ip = $_SERVER['REMOTE_ADDR'] ?? '';

// ───────── 1. DATABASE ─────────
$dbId = null;
try {
    $pdo = new PDO(
        "mysql:host={$cfg['db_host']};dbname={$cfg['db_name']};charset=utf8mb4",
        $cfg['db_user'], $cfg['db_pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    // Rate limit: max 5 per IP kada oras
    $st = $pdo->prepare("SELECT COUNT(*) FROM inquiries WHERE ip = ? AND created_at > (NOW() - INTERVAL 1 HOUR)");
    $st->execute([$ip]);
    if ((int)$st->fetchColumn() >= 5) respond(false, 'Too many submissions. Please try again later.', 429);

    $st = $pdo->prepare(
        "INSERT INTO inquiries (name,email,phone,company,category,budget,message,wants_quote,ip)
         VALUES (?,?,?,?,?,?,?,?,?)"
    );
    $st->execute([$name,$email,$phone,$company,$category,$budget,$message,$quote,$ip]);
    $dbId = (int)$pdo->lastInsertId();
} catch (Throwable $e) {
    error_log('[inquiry-db] ' . $e->getMessage());
}

// ───────── 2. BACKUP FILE ─────────
$dir = __DIR__ . '/../inquiry-backup';
if (!is_dir($dir)) @mkdir($dir, 0750, true);
@file_put_contents(
    $dir . '/inquiries-' . date('Y-m') . '.jsonl',
    json_encode([
        'time' => date('c'), 'ip' => $ip, 'name' => $name, 'email' => $email,
        'phone' => $phone, 'company' => $company, 'category' => $category,
        'budget' => $budget, 'message' => $message, 'wants_quote' => $quote,
    ], JSON_UNESCAPED_UNICODE) . "\n",
    FILE_APPEND | LOCK_EX
);

// ───────── 3. SMTP (Namecheap Private Email) ─────────
function smtp_send(array $c, string $to, string $subject, string $html, string $replyTo = '', string $replyName = ''): bool {
    $fp = @stream_socket_client("ssl://{$c['smtp_host']}:{$c['smtp_port']}", $en, $es, 15);
    if (!$fp) { error_log("[smtp] connect failed: $es"); return false; }
    stream_set_timeout($fp, 15);

    $read = function () use ($fp) {
        $out = '';
        while (($l = fgets($fp, 515)) !== false) {
            $out .= $l;
            if (isset($l[3]) && $l[3] === ' ') break;
        }
        return $out;
    };
    $cmd = function (string $s, string $expect) use ($fp, $read) {
        fwrite($fp, $s . "\r\n");
        $r = $read();
        if (strpos($r, $expect) !== 0) throw new RuntimeException("SMTP: $s => $r");
    };

    try {
        $read();
        $cmd('EHLO alphateracs.com', '250');
        $cmd('AUTH LOGIN', '334');
        $cmd(base64_encode($c['smtp_user']), '334');
        $cmd(base64_encode($c['smtp_pass']), '235');
        $cmd("MAIL FROM:<{$c['smtp_user']}>", '250');
        $cmd("RCPT TO:<$to>", '250');
        $cmd('DATA', '354');

        $h  = "Date: " . date('r') . "\r\n";
        $h .= "From: =?UTF-8?B?" . base64_encode($c['from_name']) . "?= <{$c['smtp_user']}>\r\n";
        $h .= "To: <$to>\r\n";
        if ($replyTo) $h .= "Reply-To: =?UTF-8?B?" . base64_encode($replyName) . "?= <$replyTo>\r\n";
        $h .= "Subject: =?UTF-8?B?" . base64_encode($subject) . "?=\r\n";
        $h .= "Message-ID: <" . bin2hex(random_bytes(8)) . "@alphateracs.com>\r\n";
        $h .= "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n";
        $body = chunk_split(base64_encode($html));

        fwrite($fp, $h . $body . "\r\n.\r\n");
        $r = $read();
        if (strpos($r, '250') !== 0) throw new RuntimeException("SMTP DATA: $r");
        fwrite($fp, "QUIT\r\n");
        fclose($fp);
        return true;
    } catch (Throwable $e) {
        error_log('[smtp] ' . $e->getMessage());
        @fclose($fp);
        return false;
    }
}

$e = fn($s) => htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');

// Email papunta sa company inbox
$adminHtml = "
<div style='font-family:Arial,sans-serif;max-width:600px'>
  <h2 style='color:#C0420A'>New Website Inquiry" . ($dbId ? " #$dbId" : '') . "</h2>
  <table cellpadding='8' style='border-collapse:collapse;width:100%'>
    <tr><td><b>Name</b></td><td>{$e($name)}</td></tr>
    <tr><td><b>Email</b></td><td>{$e($email)}</td></tr>
    <tr><td><b>Phone</b></td><td>{$e($phone)}</td></tr>
    <tr><td><b>Company</b></td><td>{$e($company)}</td></tr>
    <tr><td><b>Category</b></td><td>{$e($category)}</td></tr>
    <tr><td><b>Budget (PHP)</b></td><td>{$e($budget)}</td></tr>
    <tr><td><b>Needs quotation</b></td><td>" . ($quote ? 'Yes (24 business hrs)' : 'No') . "</td></tr>
  </table>
  <p><b>Message:</b></p>
  <div style='background:#f4f4f4;padding:12px;white-space:pre-wrap'>{$e($message)}</div>
  <p style='color:#888;font-size:12px'>IP: {$e($ip)} · " . date('Y-m-d H:i') . "</p>
</div>";

$sentAdmin = smtp_send($cfg, $cfg['notify_to'], "New Inquiry from $name", $adminHtml, $email, $name);

// Auto-reply sa nag-submit
$userHtml = "
<div style='font-family:Arial,sans-serif;max-width:600px'>
  <h2 style='color:#0d1b2e'>Thank you, {$e($name)}!</h2>
  <p>We received your inquiry. Our team will get back to you within <b>24 business hours</b>.</p>
  <p><b>Your message:</b></p>
  <div style='background:#f4f4f4;padding:12px;white-space:pre-wrap'>{$e($message)}</div>
  <p>— Alphatera Construction Supply<br>+63 (961) 616-7332</p>
</div>";
smtp_send($cfg, $email, 'We received your inquiry – Alphatera Construction Supply', $userHtml, $cfg['notify_to'], $cfg['from_name']);

if ($dbId || $sentAdmin) respond(true, 'Inquiry submitted.');
respond(false, 'Could not send your inquiry. Please call us or try again later.', 500);