<?php
// submit.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include 'db_connect.php';

// Check if request is POST
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Get JSON input if sent as JSON (for compatibility with same frontend code)
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    // If not JSON, try standard POST
    if (!$data) {
        $data = $_POST;
    }

    $name = $conn->real_escape_string($data['name'] ?? '');
    $email = $conn->real_escape_string($data['email'] ?? '');
    $message = $conn->real_escape_string($data['message'] ?? '');
    $secret = isset($data['secret']) && $data['secret'] ? 1 : 0;
    $feedbackType = $conn->real_escape_string($data['feedback_type'] ?? 'general');
    $satisfaction = intval($data['satisfaction'] ?? 50);

    if (empty($name) || empty($email) || empty($message)) {
        http_response_code(400);
        echo json_encode(["message" => "INCOMPLETE_DATA"]);
        exit;
    }

    // Insert into database
    $sql = "INSERT INTO hacker_form (name, email, message, secret_mode, feedback_type, satisfaction) 
            VALUES ('$name', '$email', '$message', $secret, '$feedbackType', $satisfaction)";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["message" => "DATA_ENCRYPTED_AND_ARCHIVED", "db_status" => "MySQL_WRITE_OK"]);
    } else {
        http_response_code(500);
        echo json_encode(["message" => "DATABASE_ERROR: " . $conn->error]);
    }

    $conn->close();
} else {
    http_response_code(405);
    echo json_encode(["message" => "METHOD_NOT_ALLOWED"]);
}
?>
