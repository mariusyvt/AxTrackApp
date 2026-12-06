import { Mail, MessageSquareMore } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import IconBox from "@/components/ui/IconBox";
import { CONTACT_EMAIL } from "@/utils/constants";

export default function ContactPage() {
    return (
        <main className="page-shell contact-page">
            <PageHeader title="Nous contacter" eyebrow="Aide" backHref="/profile" />
            <div className="card card--padded contact-page__intro">
                <IconBox tone="green" large>
                    <MessageSquareMore />
                </IconBox>
                <p className="contact-page__title">Une question ?</p>
                <p className="hint">Un bug ou une idée pour AxTrack ? Écris-nous, on te répond dès que possible.</p>
            </div>
            <a className="btn btn--primary" href={`mailto:${CONTACT_EMAIL}?subject=AxTrack`}>
                <Mail size={18} aria-hidden="true" />
                {CONTACT_EMAIL}
            </a>
        </main>
    );
}
