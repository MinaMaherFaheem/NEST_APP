import { compare, hash } from "bcrypt";


export const generateHash = async(
    plaintext: string,
    salt_round: number = parseInt(process.env.SALT as string)
): Promise<string> => {
    return await hash(plaintext, salt_round);
};

export const compareHash = async(
    plaintext: string,
    hash_value: string
): Promise<boolean> => {
    return await compare(plaintext, hash_value);
};