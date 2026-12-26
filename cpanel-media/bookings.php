<?php
header('Content-Type: application/json; charset=utf-8');

function reply($status, $payload) {
  http_response_code($status);
  echo json_encode($payload);
  exit;
}

$configFile = __DIR__ . '/config.php';
$uploadKey = '';
if (is_file($configFile)) {
  $config = require $configFile;
  if (is_array($config) && !empty($config['upload_key'])) {
    $uploadKey = (string) $config['upload_key'];
  }
}
if ($uploadKey === '' && getenv('MEDIA_UPLOAD_KEY')) {
  $uploadKey = (string) getenv('MEDIA_UPLOAD_KEY');
}

$provided = $_SERVER['HTTP_X_UPLOAD_KEY'] ?? '';
if ($uploadKey === '' || !hash_equals($uploadKey, $provided)) {
  reply(401, ['error' => 'Unauthorized']);
}

$dataDir = __DIR__ . '/data';
$dataFile = $dataDir . '/bookings.json';
if (!is_dir($dataDir) && !mkdir($dataDir, 0755, true)) {
  reply(500, ['error' => 'Could not create bookings folder.']);
}

function read_bookings($dataFile) {
  if (!is_file($dataFile)) return [];
  $raw = file_get_contents($dataFile);
  $data = json_decode($raw ?: '[]', true);
  return is_array($data) ? $data : [];
}

function write_bookings($dataFile, $bookings) {
  $tmp = $dataFile . '.tmp';
  $ok = file_put_contents($tmp, json_encode(array_values($bookings), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
  if ($ok === false || !rename($tmp, $dataFile)) {
    reply(500, ['error' => 'Could not save bookings.']);
  }
}

function clean_text($value, $max) {
  $text = trim(preg_replace('/\s+/', ' ', (string) $value));
  if (function_exists('mb_substr')) return mb_substr($text, 0, $max);
  return substr($text, 0, $max);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
  reply(200, ['bookings' => read_bookings($dataFile)]);
}

$body = json_decode(file_get_contents('php://input') ?: '{}', true);
if (!is_array($body)) $body = [];

if ($method === 'POST') {
  $name = clean_text($body['name'] ?? '', 120);
  $phone = clean_text($body['phone'] ?? '', 40);
  $email = clean_text($body['email'] ?? '', 120);
  $date = clean_text($body['date'] ?? '', 20);
  $service = clean_text($body['service'] ?? '', 120);
  $message = trim((string) ($body['message'] ?? ''));
  if (function_exists('mb_substr')) $message = mb_substr($message, 0, 2000);
  else $message = substr($message, 0, 2000);

  if ($name === '' || $phone === '') {
    reply(400, ['error' => 'Name and phone are required.']);
  }

  $booking = [
    'id' => 'booking-' . round(microtime(true) * 1000) . '-' . bin2hex(random_bytes(3)),
    'createdAt' => gmdate('c'),
    'name' => $name,
    'phone' => $phone,
    'email' => $email,
    'date' => $date,
    'service' => $service,
    'message' => $message,
    'status' => 'new',
  ];

  $bookings = read_bookings($dataFile);
  $bookings[] = $booking;
  write_bookings($dataFile, $bookings);
  reply(200, ['booking' => $booking]);
}

if ($method === 'PATCH') {
  $id = clean_text($body['id'] ?? '', 80);
  $status = clean_text($body['status'] ?? '', 20);
  $allowed = ['new', 'contacted', 'confirmed', 'cancelled'];
  if ($id === '' || !in_array($status, $allowed, true)) {
    reply(400, ['error' => 'Missing booking or status.']);
  }

  $bookings = read_bookings($dataFile);
  foreach ($bookings as $index => $booking) {
    if (($booking['id'] ?? '') === $id) {
      $bookings[$index]['status'] = $status;
      write_bookings($dataFile, $bookings);
      reply(200, ['booking' => $bookings[$index]]);
    }
  }
  reply(404, ['error' => 'Booking not found.']);
}

reply(405, ['error' => 'Method not allowed']);
