import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";

export default function CguPage() {
    return (
        <main className="page-shell legal-page">
            <PageHeader title="CGU" backHref="/profile" />

            <h2 className="legal-page__title">Conditions Générales d&apos;Utilisation</h2>

            <section>
                <h3>1. Objet</h3>
                <p>
                    Les présentes conditions générales d&apos;utilisation (CGU) régissent l&apos;accès et l&apos;utilisation
                    de l&apos;application AxTrack. En créant un compte, vous acceptez sans réserve les présentes CGU.
                </p>
            </section>

            <section>
                <h3>2. Accès au service</h3>
                <p>
                    AxTrack est accessible gratuitement à toute personne disposant d&apos;un accès Internet.
                    L&apos;inscription requiert une adresse e-mail valide. Vous êtes responsable de la confidentialité
                    de vos identifiants.
                </p>
            </section>

            <section>
                <h3>3. Utilisation du service</h3>
                <p>Vous vous engagez à utiliser AxTrack de manière loyale et à ne pas :</p>
                <ul>
                    <li>publier de contenu illicite, offensant ou portant atteinte aux droits de tiers ;</li>
                    <li>tenter de perturber ou de compromettre la sécurité du service ;</li>
                    <li>usurper l&apos;identité d&apos;un tiers ;</li>
                    <li>utiliser le service à des fins commerciales non autorisées.</li>
                </ul>
            </section>

            <section>
                <h3>4. Contenus utilisateurs</h3>
                <p>
                    Vous conservez la propriété des contenus que vous enregistrez (séances, exercices, photo de
                    profil). Vous garantissez disposer des droits nécessaires sur ces contenus et accordez à AxTrack une
                    licence d&apos;utilisation limitée au fonctionnement du service.
                </p>
            </section>

            <section>
                <h3>5. Avertissement santé</h3>
                <p>
                    AxTrack est un outil de suivi d&apos;entraînement et ne remplace pas l&apos;avis d&apos;un médecin ou
                    d&apos;un coach qualifié. Pratiquez une activité physique adaptée à votre condition. L&apos;éditeur ne
                    saurait être tenu responsable d&apos;une blessure ou des décisions prises sur la base de
                    l&apos;application.
                </p>
            </section>

            <section>
                <h3>6. Responsabilité</h3>
                <p>
                    Le service est fourni « en l&apos;état ». L&apos;éditeur s&apos;efforce d&apos;assurer sa disponibilité
                    mais ne garantit pas l&apos;absence d&apos;interruptions ou d&apos;erreurs. Sa responsabilité ne
                    saurait être engagée en cas de force majeure ou de mauvaise utilisation.
                </p>
            </section>

            <section>
                <h3>7. Suppression de compte</h3>
                <p>
                    Vous pouvez supprimer votre compte à tout moment depuis votre profil. L&apos;éditeur se réserve le
                    droit de suspendre ou supprimer un compte en cas de non-respect des présentes CGU.
                </p>
            </section>

            <section>
                <h3>8. Modification des CGU</h3>
                <p>
                    L&apos;éditeur peut modifier les présentes CGU à tout moment. Les utilisateurs seront informés des
                    modifications substantielles.
                </p>
            </section>

            <section>
                <h3>9. Droit applicable</h3>
                <p>
                    Les présentes CGU sont soumises au droit français. En cas de litige, une solution amiable sera
                    recherchée avant toute action judiciaire.
                </p>
            </section>

            <h2 className="legal-page__title">Politique de confidentialité</h2>

            <section>
                <h3>1. Responsable du traitement</h3>
                <p>
                    Le responsable du traitement est l&apos;éditeur de l&apos;application, particulier agissant à titre
                    non professionnel. Pour toute question relative à vos données ou pour exercer vos droits, utilisez
                    le <Link href="/profile/contact">formulaire de contact</Link>.
                </p>
            </section>

            <section>
                <h3>2. Données collectées</h3>
                <ul>
                    <li>
                        <strong>Données de compte :</strong> adresse e-mail, prénom, nom, mot de passe (chiffré).
                    </li>
                    <li>
                        <strong>Données de profil :</strong> photo, téléphone et date de naissance (facultatifs).
                    </li>
                    <li>
                        <strong>Données d&apos;utilisation :</strong> séances, exercices, séries et historique
                        d&apos;entraînement.
                    </li>
                    <li>
                        <strong>Données techniques :</strong> nécessaires au fonctionnement (session, sécurité).
                    </li>
                </ul>
            </section>

            <section>
                <h3>3. Finalités et bases légales</h3>
                <ul>
                    <li>
                        <strong>Fournir le service</strong> (gestion du compte, suivi des entraînements) — exécution du
                        contrat.
                    </li>
                    <li>
                        <strong>Assurer la sécurité</strong> du service — intérêt légitime.
                    </li>
                    <li>
                        <strong>Respecter nos obligations légales</strong> — obligation légale.
                    </li>
                </ul>
            </section>

            <section>
                <h3>4. Durée de conservation</h3>
                <p>
                    Vos données sont conservées tant que votre compte est actif. La suppression du compte efface
                    immédiatement toutes vos données, sauf obligation légale de conservation.
                </p>
            </section>

            <section>
                <h3>5. Partage des données</h3>
                <p>
                    Vos données ne sont ni vendues ni louées. Elles peuvent être traitées par nos sous-traitants
                    techniques (hébergement, envoi d&apos;e-mails) dans le strict cadre du service.
                </p>
            </section>

            <section>
                <h3>6. Vos droits</h3>
                <p>Conformément au RGPD, vous disposez des droits suivants :</p>
                <ul>
                    <li>Droit d&apos;accès, de rectification et d&apos;effacement</li>
                    <li>Droit à la limitation et à l&apos;opposition au traitement</li>
                    <li>Droit à la portabilité de vos données</li>
                    <li>Droit de retirer votre consentement à tout moment</li>
                </ul>
                <p>
                    Pour exercer ces droits, utilisez le <Link href="/profile/contact">formulaire de contact</Link>.
                    Vous pouvez également introduire une réclamation auprès de la CNIL (
                    <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">
                        www.cnil.fr
                    </a>
                    ).
                </p>
            </section>

            <section>
                <h3>7. Sécurité</h3>
                <p>
                    Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos
                    données (mots de passe chiffrés, sessions sécurisées par cookies httpOnly, connexions chiffrées
                    HTTPS).
                </p>
            </section>
        </main>
    );
}
