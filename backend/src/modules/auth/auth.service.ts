import { UserModel } from "../users/user.model";
import { hashPassword, comparePassword } from "../../utils/hash";
import { generateToken } from "../../utils/jwt";
import { RegisterDTO, LoginDTO } from "./auth.validation";

export class AuthService {
  async register(data: RegisterDTO) {
    const exists = await UserModel.findOne({ email: data.email });
    if (exists) throw new Error("Email already registered");

    const hashed = await hashPassword(data.password);

    const user = await UserModel.create({
      name: data.name,
      email: data.email,
      password: hashed,
    });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
    };
  }

  async login(data: LoginDTO) {
    const user = await UserModel.findOne({ email: data.email });
    if (!user) throw new Error("Invalid credentials");

    const match = await comparePassword(data.password, user.password);
    if (!match) throw new Error("Invalid credentials");

    const token = generateToken(user._id.toString());

    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async profile(id: string) {
    return UserModel.findById(id).select("id name email createdAt");
  }
}
