<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleOrPermissionMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, $roleOrPermission, $guard = null): Response
    {
        if (app('auth')->guest()) {
            abort(403, 'User is not logged in.');
        }

        $rolesOrPermissions = is_array($roleOrPermission)
            ? $roleOrPermission
            : explode('|', $roleOrPermission);

        foreach ($rolesOrPermissions as $roleOrPermission) {
            if ($request->user()->hasRole($roleOrPermission) || $request->user()->hasPermissionTo($roleOrPermission)) {
                return $next($request);
            }
        }

        abort(403, 'User does not have the right roles or permissions.');
    }
}
