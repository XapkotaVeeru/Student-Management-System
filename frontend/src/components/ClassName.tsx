import { useAllClasses } from "./classLookups";

// Shows the name of a class from its id (admin screens only).
export function ClassName({ id }: { id: number | null | undefined }) {
    const classes = useAllClasses();

    if (id === null || id === undefined) {
        return <span className="text-slate-400">Not assigned</span>;
    }

    const found = classes.data?.items.find((schoolClass) => schoolClass.id === id);
    if (found) return <>{found.name}</>;

    return <span className="text-slate-400">Class #{id}</span>;
}
