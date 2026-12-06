import { NextResponse } from "next/server";

// La session est émise par l'API (cookie httpOnly sur le domaine de l'API) et n'est pas
// lisible depuis l'origine Next.js : une redirection basée sur ce cookie serait fausse
// et provoquerait des boucles. La session est donc vérifiée côté client (AuthContext).
export function middleware() {
    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico|favicon-32.png|sw.js|manifest.json|icons|images|offline).*)",
    ],
};
