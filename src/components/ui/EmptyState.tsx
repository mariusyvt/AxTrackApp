import Image from "next/image";

export default function EmptyState({ message }: { message: string }) {
    return (
        <div className="empty-state">
            <Image
                src="/images/DumbellCross.webp"
                alt=""
                width={111}
                height={111}
                className="empty-state__image"
                priority
            />
            <p className="empty-state__text">{message}</p>
        </div>
    );
}
