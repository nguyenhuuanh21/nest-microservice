import { Transform } from "class-transformer";
import { IsEnum, IsOptional, IsString,Length } from "class-validator";
import { UserRole, UserStatus } from "src/generated/prisma/enums";

export class UpdateUserDto {
    @Transform(({ value }) => typeof value === "string" ? value.trim() : value)
    @IsOptional()
    @IsString()
    @Length(1, 255)
    fullName?: string;
    @IsOptional()
    @IsString()
    @Length(1, 10)
    phone?: string;
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;
    @IsOptional()
    @IsEnum(UserStatus)
    status?: UserStatus;
}