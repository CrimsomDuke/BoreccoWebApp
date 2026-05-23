

interface LoginDTO{
    username: string;
    password: string;
}

interface RegisterDTO{
    username: string;
    password: string;
    email: string;
}

export type { LoginDTO, RegisterDTO };