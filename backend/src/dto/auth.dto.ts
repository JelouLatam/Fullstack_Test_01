export class RegisterUserDto {
  email: string;
  password: string;
  name: string;
}

export class LoginUserDto {
  email: string;
  password: string;
}

// DTO para respuestas de usuario (sin password)
export class UserResponseDto {
  id: string;
  email: string;
  name: string;
  createdAt: Date;

  constructor(user: any) {
    this.id = user.id;
    this.email = user.email;
    this.name = user.name;
    this.createdAt = user.createdAt;
  }
}
