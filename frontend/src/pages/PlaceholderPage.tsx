import { Card, EmptyState, PageHeader } from "../ui/primitives";

// Shown for every screen that is not built yet.
export function PlaceholderPage({ title }: { title: string }) {
    return (
        <>
            <PageHeader title={title} />
            <Card>
                <EmptyState title="This screen is coming next" hint="It will be built in a later step." />
            </Card>
        </>
    );
}