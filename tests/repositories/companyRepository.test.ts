
import "dotenv/config";

import { randomUUID } from "node:crypto";
import {
    afterAll,
    describe,
    expect,
    it
} from "vitest";

import { companyRepository } from "../../src/repositories/companyRepository.js";
import prisma from "../../src/database/prisma.js";

import type { CompanyCreateInput } from "../../src/types/Company.js";

const createdCompanyIds: string[] = [];

function createCompanyInput(
    overrides: Partial<CompanyCreateInput> = {}
): CompanyCreateInput {
    return {
        name: `Job Radar Test ${randomUUID()}`,
        careerUrl: "https://example.com/careers",
        atsProvider: "greenhouse",
        boardId: "test-board",
        ...overrides
    };
}

describe("CompanyRepository", () => {
    afterAll(async () => {
        try {
            if (createdCompanyIds.length > 0) {
                await prisma.company.deleteMany({
                    where: {
                        id: {
                            in: createdCompanyIds
                        }
                    }
                });
            }
        } finally {
            await prisma.$disconnect();
        }
    });

    it("should create a company", async () => {
        const input = createCompanyInput();

        const company = await companyRepository.create(input);
        createdCompanyIds.push(company.id);

        expect(company.id).toBeTruthy();
        expect(company.name).toBe(input.name);
        expect(company.careerUrl).toBe(input.careerUrl);
        expect(company.atsProvider).toBe(input.atsProvider);
        expect(company.boardId).toBe(input.boardId);
        expect(company.isActive).toBe(true);
        expect(company.createdAt).toBeInstanceOf(Date);
        expect(company.updatedAt).toBeInstanceOf(Date);
    });

    it("should default boardId to null when it is not provided", async () => {
        const input = createCompanyInput();

        delete (input as Partial<CompanyCreateInput>).boardId;

        const company = await companyRepository.create(input);
        createdCompanyIds.push(company.id);

        expect(company.boardId).toBeNull();
    });

    it("should find an existing company by name", async () => {
        const input = createCompanyInput({
            name: `Find Company ${randomUUID()}`
        });

        const createdCompany = await companyRepository.create(input);
        createdCompanyIds.push(createdCompany.id);

        const foundCompany = await companyRepository.findByName(
            input.name
        );

        expect(foundCompany).not.toBeNull();
        expect(foundCompany?.id).toBe(createdCompany.id);
        expect(foundCompany?.name).toBe(input.name);
    });

    it("should find a company regardless of name casing", async () => {
        const input = createCompanyInput({
            name: `Case Insensitive ${randomUUID()}`
        });

        const createdCompany = await companyRepository.create(input);
        createdCompanyIds.push(createdCompany.id);

        const foundCompany = await companyRepository.findByName(
            input.name.toUpperCase()
        );

        expect(foundCompany?.id).toBe(createdCompany.id);
    });

    it("should return null when a company does not exist", async () => {
        const result = await companyRepository.findByName(
            `Nonexistent Company ${randomUUID()}`
        );

        expect(result).toBeNull();
    });
});
