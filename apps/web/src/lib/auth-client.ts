"use client";

import { createAuthClient } from "better-auth/react";

/**
 * Cliente de autenticación para componentes de React.
 *
 * No fijamos `baseURL`: better-auth resuelve el origen actual del navegador.
 * Así las llamadas (incluido el cierre de sesión) siguen funcionando cuando la
 * aplicación se abre por otro host o puerto —por ejemplo `127.0.0.1:3100`— y no
 * se rompen por CORS ni dejan la sesión abierta.
 */
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
