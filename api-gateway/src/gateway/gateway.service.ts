import { HttpService } from "@nestjs/axios";
import { BadGatewayException, GatewayTimeoutException, HttpException, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { isAxiosError, Method } from "axios";
interface ForwardOptions {
    url: string;
    method: Method;
    data?: unknown;
    params?: Record<string, unknown>;
    authorization?: string;
}
@Injectable()
export class GatewayService {
    constructor(
        private readonly config: ConfigService,
        private readonly httpService: HttpService
    ) {

    }
    get authServiceUrl() {
        return this.config.get<string>('AUTH_SERVICE_URL') || "http://localhost:3001";
    }
    get userServiceUrl() {
        return this.config.get<string>('USER_SERVICE_URL') || "http://localhost:3002";
    }
    async forward(options: ForwardOptions) {
        try {
            const response = await this.httpService.axiosRef.request({
                method: options.method,
                url: options.url,
                data: options.data,
                params: options.params,
                headers: options.authorization ? { authorization: options.authorization } : undefined
            })
            return response.data;
        } catch (error: unknown) {
            if (!isAxiosError<string | Record<string, unknown>>(error)) {
                throw error;
            }

            if (
                error.response &&
                error.response.status >= 400 &&
                error.response.status <= 599
            ) {
                throw new HttpException(
                    error.response.data ?? 'Service returned an error',
                    error.response.status,
                );
            }

            if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
                throw new GatewayTimeoutException('Service response timed out');
            }

            if (error.code === 'ECONNREFUSED') {
                throw new ServiceUnavailableException('Service unavailable');
            }

            throw new BadGatewayException('Failed to communicate with service');
        }


    }
}