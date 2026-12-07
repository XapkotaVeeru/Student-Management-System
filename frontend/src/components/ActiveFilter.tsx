import { SelectField } from "../ui/forms";

interface ActiveFilterProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
}

// "All / Active / Inactive" dropdown. The value is "", "true" or "false" and can be sent as isActive.
export function ActiveFilter({ value, onChange, label = "Status" }: ActiveFilterProps) {
    return (
        <div className="w-40">
            <SelectField
                label={label}
                value={value}
                onChange={onChange}
                options={[
                    { value: "", label: "All" },
                    { value: "true", label: "Active" },
                    { value: "false", label: "Inactive" },
                ]}
            />
        </div>
    );
}
