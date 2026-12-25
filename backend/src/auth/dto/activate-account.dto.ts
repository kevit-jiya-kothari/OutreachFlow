import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class ActivateAccountDto {
    @IsString()
    @IsNotEmpty()
    token: string;

    @IsString()
    @MinLength(8)
    @MaxLength(50)
    password: string;
}
