import bcrypt from "bcryptjs";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  email: string;
  expiresAt: string;
}

const USERS_STORAGE_KEY = "habit_tracker_users";
const SESSION_STORAGE_KEY = "habit_tracker_session";

export const authUtils = {
  // Hash password using bcryptjs
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  },

  // Compare password with hash
  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  },

  // Get all users from localStorage
  getAllUsers(): User[] {
    if (typeof window === "undefined") return [];
    const data = localStorage.getItem(USERS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Get user by email
  getUserByEmail(email: string): User | null {
    const users = this.getAllUsers();
    return (
      users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null
    );
  },

  // Create new user
  async createUser(email: string, password: string): Promise<User> {
    const users = this.getAllUsers();

    // Check if user exists
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("User already exists");
    }

    const passwordHash = await this.hashPassword(password);
    const user: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    users.push(user);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    return user;
  },

  // Login user
  async loginUser(email: string, password: string): Promise<Session> {
    const user = this.getUserByEmail(email);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const passwordMatch = await this.comparePassword(
      password,
      user.passwordHash,
    );
    if (!passwordMatch) {
      throw new Error("Invalid email or password");
    }

    const session: Session = {
      userId: user.id,
      email: user.email,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
    };

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    return session;
  },

  // Get current session
  getSession(): Session | null {
    if (typeof window === "undefined") return null;
    const data = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!data) return null;

    const session: Session = JSON.parse(data);
    const expiresAt = new Date(session.expiresAt);
    const now = new Date();

    // Check if session is expired
    if (now > expiresAt) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }

    return session;
  },

  // Logout user
  logout(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(SESSION_STORAGE_KEY);
  },
};
