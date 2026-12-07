// A person's full name, or a muted "Name not set" for profiles that are still empty
// (accounts created by an administrator start without a name).
export function PersonName({ first, last }: { first: string; last: string }) {
    const name = `${first} ${last}`.trim();

    if (!name) {
        return <span className="font-normal italic text-slate-400">Name not set</span>;
    }

    return <>{name}</>;
}
