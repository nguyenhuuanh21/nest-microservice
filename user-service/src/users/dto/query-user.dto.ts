import { Type } from "class-transformer";
import { IsEnum, IsIn, IsOptional, IsString, Max, Min } from "class-validator";
import { UserRole, UserStatus } from "src/generated/prisma/enums";

export class QueryUserDto {
    @IsOptional()
    @Type(() => Number)
    @Min(1)
    page?: number;
    @IsOptional()
    @Type(() => Number)
    @Min(1)
    @Max(100)
    limit?: number;
    @IsOptional()
    @IsString()
    search?: string;
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;
    @IsOptional()
    @IsEnum(UserStatus)
    status?: UserStatus;
    @IsOptional()
    @IsIn(["id","email","fullName","createdAt","updatedAt"])
    sortBy?: string;
    @IsOptional()
    @IsIn(["asc","desc"])
    sortOrder?:string;
}