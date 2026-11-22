export interface Company{
    id: string;
    name: string;
    careerUrl: string;
    atsProvider: "greenhouse" | "lever" | "ashby" |"workday" | "custom" | "unknown"
    boardId?: string;
    isActive: boolean;
    createdAt: Date;
}