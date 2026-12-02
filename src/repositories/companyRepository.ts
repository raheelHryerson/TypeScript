
import prisma from "../database/prisma.js";
import type { CompanyCreateInput } from "../types/Company.js";

export const companyRepository = {
    async create(input: CompanyCreateInput) {
        return prisma.company.create({
            data: {
                name: input.name,
                careerUrl: input.careerUrl,
                atsProvider: input.atsProvider,
                boardId: input.boardId ?? null,
            },
        });
    },

    async findByName(name: string) {
        return prisma.company.findFirst({
            where: {
                name: {
                    equals: name,
                    mode: "insensitive",
                },
            },
        });
    },
};
