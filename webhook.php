<?php
require 'vendor/autoload.php'; // Load Composer libraries

use Stripe\Webhook;
use Aws\CognitoIdentityProvider\CognitoIdentityProviderClient;

// Set your Stripe webhook secret
$endpoint_secret = 'your_stripe_webhook_secret';
$payload = @file_get_contents('php://input');
$sig_header = $_SERVER['HTTP_STRIPE_SIGNATURE'];

try {
    $event = Webhook::constructEvent($payload, $sig_header, $endpoint_secret);

    // Extract customer email from the event
    $email = $event->data->object->customer_email;

    // Initialize AWS Cognito client
    $cognitoClient = new CognitoIdentityProviderClient([
        'region' => 'your_region',
        'version' => 'latest',
        'credentials' => [
            'key' => 'your_aws_key',
            'secret' => 'your_aws_secret',
        ],
    ]);

    // Update subscription status in Cognito
    $status = ($event->type === 'customer.subscription.deleted') ? 'inactive' : 'active';
    $cognitoClient->adminUpdateUserAttributes([
        'UserPoolId' => 'your_user_pool_id',
        'Username' => $email,
        'UserAttributes' => [
            ['Name' => 'custom:subscription_status', 'Value' => $status],
        ],
    ]);

    http_response_code(200); // Success response to Stripe
} catch (\Exception $e) {
    http_response_code(400); // Error response
    exit();
}
?>