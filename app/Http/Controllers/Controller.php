<?php

namespace App\Http\Controllers;

use OpenApi\Attributes as OA;

#[OA\Info(
    version: "1.0.0",
    title: "Radio Azura API",
    description: "Public REST API endpoints for Radio Azura listener applications"
)]
#[OA\Server(
    url: L5_SWAGGER_CONST_HOST,
    description: "Radio Azura API Server"
)]
abstract class Controller
{
    //
}
