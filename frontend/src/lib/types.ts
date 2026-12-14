// ---- shared shapes ----------------------------------------------------------

export type Role = "Admin" | "Teacher" | "Student";
export type Gender = "Male" | "Female" | "Other";
export type MarkStatus = "Draft" | "Submitted" | "Approved" | "Rejected";
export type ReExamStatus = "Pending" | "Approved" | "Rejected" | "Completed";
export type PromotionStatus = "Pending" | "Approved" | "Rejected";

// Every API response: { status, message, data }
export interface ApiResponse<T> {
    status: boolean;
    message: string;
    data: T | null;
}

// Paged lists: data = { items, page, pageSize, totalCount, totalPages }
export interface Paged<T> {
    items: T[];
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
}

export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
}

// ---- response DTOs -----------------------------------------------------------

export interface UserDto {
    id: number;
    username: string;
    email: string;
    isActive: boolean;
    userRole: Role;
    createdAt: string;
    updatedAt: string;
    // Set by the users list from the student / teacher profile. Missing for admins, who have no profile.
    firstName?: string | null;
    lastName?: string | null;
    // Set by the users list: true for a student registration that is waiting for approval.
    isPendingApproval?: boolean;
}

export interface ClassDto {
    id: number;
    name: string;
    isActive: boolean;
    academicYear: string;
}

export interface SubjectDto {
    id: number;
    name: string;
    description: string;
    subjectCode: string;
    isActive: boolean;
}

export interface ExamDto {
    id: number;
    startDate: string;
    endDate: string;
    schoolClassId: number;
    name: string;
    examType: string;
    isActive: boolean;
    isPublished: boolean;
}

export interface StudentDto {
    id: number;
    studentNumber: string;
    admissionNumber: string;
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth: string | null;
    phoneNumber: string | null;
    gender: Gender | null;
    address: string;
    schoolClassId: number | null;
    enrollmentDate: string;
    isActive: boolean;
}

export interface TeacherDto {
    id: number;
    employeeNumber: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    isActive: boolean;
}

export interface MarkDto {
    id: number;
    examId: number;
    marksObtained: number;
    maxMarks: number;
    subjectId: number;
    studentId: number;
    enteredOn: string;
    updatedOn: string;
    status: MarkStatus;
    isReExam: boolean;
    isPublished: boolean;
}

export interface TeacherMarkDto {
    id: number;
    examId: number;
    examName: string;
    subjectId: number;
    subjectName: string;
    studentId: number;
    studentNumber: string;
    studentName: string;
    marksObtained: number;
    maxMarks: number;
    status: MarkStatus;
    isReExam: boolean;
    isPublished: boolean;
    updatedOn: string;
    reviewComment: string | null;
}

export interface ReExamDto {
    id: number;
    examId: number;
    subjectId: number;
    studentId: number;
    reason: string;
    status: ReExamStatus;
    appliedAt: string;
    reviewedAt: string | null;
    reviewedByUserId: number | null;
    comment: string;
}

export interface MyReExamDto {
    id: number;
    examId: number;
    examName: string;
    subjectId: number;
    subjectName: string;
    reason: string;
    status: ReExamStatus;
    appliedAt: string;
    reviewedAt: string | null;
    comment: string;
}

export interface TeacherReExamDto {
    applicationId: number;
    examId: number;
    examName: string;
    subjectId: number;
    subjectName: string;
    studentId: number;
    studentNumber: string;
    studentName: string;
    reason: string;
    appliedAt: string;
}

export interface PromotionDto {
    id: number;
    studentId: number;
    fromSchoolClassId: number;
    toSchoolClassId: number;
    academicYear: number;
    promotionDate: string;
    status: PromotionStatus;
    approvedByUserId: number | null;
}

export interface MyPromotionDto {
    id: number;
    fromSchoolClassId: number;
    fromClassName: string;
    toSchoolClassId: number;
    toClassName: string;
    academicYear: number;
    status: PromotionStatus;
    promotionDate: string;
}

export interface StudentResultDto {
    examId: number;
    examName: string;
    subjectId: number;
    subjectName: string;
    marksObtained: number;
    maxMarks: number;
    status: MarkStatus;
    isReExam: boolean;
}

export interface TeacherClassDto {
    classId: number;
    className: string;
    academicYear: string;
}

export interface TeacherSubjectDto {
    subjectId: number;
    subjectName: string;
    subjectCode: string;
}

export interface ClassStudentDto {
    id: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
    email: string;
}

export interface TeacherAssignmentDto {
    id: number;
    teacherId: number;
    teacherName: string;
    employeeNumber: string;
    schoolClassId: number;
    schoolClassName: string;
    subjectId: number;
    subjectName: string;
}

export interface ClassSubjectDto {
    id: number;
    schoolClassId: number;
    schoolClassName: string;
    subjectId: number;
    subjectName: string;
    subjectCode: string;
}

export interface NoticeDto {
    id: number;
    title: string;
    message: string;
    schoolClassId: number | null;
    createdAt: string;
    audience: "Everyone" | "Students" | "Teachers";
}