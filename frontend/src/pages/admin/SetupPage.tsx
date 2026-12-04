import { useState } from "react";
import { Tabs } from "../../components/Tabs";
import { PageHeader } from "../../ui/primitives";
import { ClassSubjectsTab } from "./ClassSubjectsTab";
import { TeacherAssignmentsTab } from "./TeacherAssignmentsTab";

const TABS = [
    { id: "subjects", label: "Class subjects" },
    { id: "teachers", label: "Teacher assignments" },
];

export function SetupPage() {
    const [tab, setTab] = useState("subjects");

    return (
        <>
            <PageHeader
                title="Academic setup"
                subtitle="First link subjects to classes, then assign teachers to those subjects."
            />
            <Tabs tabs={TABS} active={tab} onChange={setTab} />
            {tab === "subjects" ? <ClassSubjectsTab /> : <TeacherAssignmentsTab />}
        </>
    );
}
