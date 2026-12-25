<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * [POIN 2 - ROLE & AKSES HALAMAN: Otorisasi Role di Backend]
     * Izinkan request hanya jika role user di database sesuai (contoh: role:creator).
     * Jika tidak sesuai, kembalikan status 403 Forbidden dalam format JSON.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = auth('api')->user();

        if (! $user || ! in_array($user->role, $roles, true)) {
            return response()->json([
                'message' => 'Forbidden: role Anda tidak memiliki akses ke fitur ini',
            ], 403);
        }

        return $next($request);
    }
}
