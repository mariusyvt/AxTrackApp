import { Mail } from "lucide-react";
import StackHeader from "@/components/ui/StackHeader";
import { CONTACT_EMAIL } from "@/utils/constants";

export default function ContactPage() {
    return (
        <main className="page-shell contact-page">
            <StackHeader title="Nous contacter" backHref="/profile" />
            <p className="text-block">
                Une question, un bug ou une idée pour AxTrack ? Écris-nous, on te répond dès que possible.
            </p>
            <a className="button button--primary contact-page__button" href={`mailto:${CONTACT_EMAIL}?subject=AxTrack`}>
                <Mail size={26} aria-hidden="true" />
                {CONTACT_EMAIL}
            </a>
        </main>
    );
}
