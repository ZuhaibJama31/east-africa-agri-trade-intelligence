<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\PlatformAuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Authenticate the Broker (Me) and issue Sanctum token.
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials do not match our brokerage records.'],
            ]);
        }

        $token = $user->createToken('broker-auth-token')->plainTextToken;

        // Secure Audit Log
        PlatformAuditLog::create([
            'user_email' => $user->email,
            'action_performed' => 'Authenticated successfully onto broker platform',
            'target_table' => 'users'
        ]);

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ],
            'token' => $token,
        ]);
    }

    /**
     * Revoke current token.
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        PlatformAuditLog::create([
            'user_email' => $request->user()->email,
            'action_performed' => 'User logged out',
            'target_table' => 'users'
        ]);

        return response()->json([
            'message' => 'Token revoked successfully.'
        ]);
    }



public function forgotPassword(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'new_password' => 'required|min:8|confirmed',
    ]);

    $user = User::where('email', $request->email)->first();

    if (! $user) {
        throw ValidationException::withMessages([
            'email' => ['No account found with this email.'],
        ]);
    }

    $user->password = Hash::make($request->new_password);
    $user->save();

    PlatformAuditLog::create([
        'user_email' => $user->email,
        'action_performed' => 'Password reset',
        'target_table' => 'users',
    ]);

    return response()->json([
        'message' => 'Password updated successfully.',
    ]);
}

    /**
     * Verify current auth status.
     */
    public function me(Request $request)
    {
        return response()->json($request->user());
    }


}
