import { Mail } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import { CONTACT_EMAIL } from "@/utils/constants";

export default function ContactPage() {
    return (
        <main className="page-shell contact-page">
            <PageHeader title="Nous contacter" backHref="/profile" />
            <a className="btn btn--primary" href={`mailto:${CONTACT_EMAIL}?subject=AxTrack`}>
                <Mail size={18} aria-hidden="true" />
                {CONTACT_EMAIL}
            </a>
        </main>
    );
}
