import { ConflictException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { AccountStatus } from "src/generated/prisma/enums";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class AccessTokenStrategy extends PassportStrategy(Strategy, "access-token") {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly config: ConfigService,

    ) {
        super({
            jwtFromRequest:ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: config.get<string>("JWT_ACCESS_KEY", "jwt-access-key"),
            ignoreExpiration: false,
            
        })
    }
    async validate(payload:{
        sub:number,
        sid:string,
        type:string
    }) {
        if(payload.type!=="access"){
            throw new ConflictException("Invalid token type")
        }
        const account=await this.prismaService.account.findUnique({
            where:{
                id:payload.sub
            }
        })
        if(!account){
            throw new ConflictException("Account not found")
        }
        if(account.status!==AccountStatus.ACTIVE){
            throw new ConflictException("Account is not active")
        }
        return{
            id:account.id,
            email:account.email,
            sessionId:payload.sid
        }
    }
}