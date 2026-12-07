import { FormGrid, TextField } from "../ui/forms";

interface MarkFieldsProps {
    obtained: string;
    max: string;
    onObtained: (value: string) => void;
    onMax: (value: string) => void;
    obtainedError?: string;
    maxError?: string;
}

// The "marks obtained" and "maximum marks" inputs, shared by the mark forms.
export function MarkFields({ obtained, max, onObtained, onMax, obtainedError, maxError }: MarkFieldsProps) {
    return (
        <FormGrid columns={2}>
            <TextField
                label="Marks obtained"
                type="number"
                required
                min={0}
                step="0.01"
                value={obtained}
                onChange={onObtained}
                error={obtainedError}
            />
            <TextField
                label="Maximum marks"
                type="number"
                required
                min={0}
                step="0.01"
                value={max}
                onChange={onMax}
                error={maxError}
            />
        </FormGrid>
    );
}
