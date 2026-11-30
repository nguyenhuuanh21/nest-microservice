import { Transform } from "class-transformer"
import { IsEmail, IsEnum, IsInt, IsOptional, IsString, Length, Max, Min } from "class-validator"
import { UserStatus } from "src/generated/prisma/enums"

export class CreateUserDto {
    @IsInt()
    @Min(1)
    @Max(2147483647)
    accountId!:number
    @Transform(({ value }) =>typeof value==="string" ? value.trim() : value)
    @IsString()
    @Length(1, 255)
    fullName!:string
    @Transform(({ value }) =>typeof value==="string" ? value.trim().toLowerCase() : value)
    @IsEmail()
    @Length(1, 255)
    email!:string
    @IsString()
    @Length(1, 10)
    phone!:string
    @IsOptional()
    @IsEnum(UserStatus)
    status?:UserStatus
}