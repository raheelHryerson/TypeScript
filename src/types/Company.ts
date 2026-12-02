
export type AtsProvider =
    | "greenhouse"
    | "lever"
    | "ashby"
    | "workday"
    | "custom"
    | "unknown";

export interface Company {
    id: string;
    name: string;
    careerUrl: string;
    atsProvider: AtsProvider;
    boardId: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CompanyCreateInput {
    name: string;
    careerUrl: string;
    atsProvider: AtsProvider;
    boardId?: string;
}
