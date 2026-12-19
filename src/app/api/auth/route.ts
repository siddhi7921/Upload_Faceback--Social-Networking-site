import { NextRequest, NextResponse } from "next/server";
import {
  getServerSession,
  hashPassword,
  SESSION_COOKIE_NAME,
  signSession,
} from "@/lib/auth";
import { getStore, persistStore, sanitizeUser } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    action: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    password?: string;
    dateOfBirth?: string;
    gender?: string;
    targetUserId?: string;
    pageId?: string | null;
  };

  const state = getStore();
  const currentSession = await getServerSession();

  const applySessionCookie = (
    res: NextResponse,
    payload: typeof currentSession
  ) => {
    res.cookies.set(SESSION_COOKIE_NAME, signSession(payload), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  };

  if (body.action === "login") {
    const identifier = (body.email ?? body.phone ?? "").trim().toLowerCase();
    const user = state.users.find(
      (u) =>
        u.email.toLowerCase() === identifier ||
        (u.phone && u.phone.toLowerCase() === identifier)
    );
    if (!user || (body.password && user.passwordHash !== hashPassword(body.password))) {
      return NextResponse.json(
        { error: "Invalid email/phone or password." },
        { status: 401 }
      );
    }
    user.isDeactivated = false;
    user.isOnline = true;
    persistStore();
    const accounts = Array.from(new Set([user.userId, ...currentSession.accountIds]));
    const nextSession = {
      userId: user.userId,
      actingAsPageId: null,
      accountIds: accounts,
      issuedAt: Date.now(),
    };
    return applySessionCookie(
      NextResponse.json({ viewer: sanitizeUser(user, user.userId, state) }),
      nextSession
    );
  }

  if (body.action === "signup") {
    const firstName = (body.firstName ?? "").trim();
    const lastName = (body.lastName ?? "").trim();
    const emailOrPhone = (body.email ?? body.phone ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    if (!firstName || !lastName || !emailOrPhone || !password) {
      return NextResponse.json(
        { error: "All required signup fields must be completed." },
        { status: 400 }
      );
    }
    const exists = state.users.some(
      (u) => u.email.toLowerCase() === emailOrPhone
    );
    if (exists) {
      return NextResponse.json(
        { error: "An account with this email or phone already exists." },
        { status: 409 }
      );
    }
    const userId = `usr_${Date.now()}`;
    const displayName = `${firstName} ${lastName}`;
    const username = `${firstName}.${lastName}`.toLowerCase().replace(/[^a-z0-9.]/g, "");
    state.users.push({
      userId,
      firstName,
      lastName,
      email: emailOrPhone.includes("@") ? emailOrPhone : `${username}@faceback.dev`,
      phone: emailOrPhone.includes("@") ? undefined : emailOrPhone,
      passwordHash: hashPassword(password),
      username: `${username}.${userId.slice(-4)}`,
      displayName,
      avatarUrl: "/images/profile-pic.jpg",
      coverUrl:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      coverPositionY: 50,
      bio: "New to Faceback!",
      pronouns: "",
      workplace: "",
      roleTitle: "",
      education: "",
      currentCity: "",
      hometown: "",
      relationship: "",
      website: "",
      hobbies: [],
      travelPlans: [],
      favoriteQuotes: "",
      featuredPhotos: [],
      dateOfBirth: body.dateOfBirth || "2000-01-01",
      gender: body.gender || "PREFER_NOT_TO_SAY",
      isOnline: true,
      showActiveStatus: true,
      twoFactorEnabled: false,
      defaultPostAudience: "FRIENDS",
      profileVisibility: "PUBLIC",
      isDeactivated: false,
      friendCount: 0,
      followerCount: 0,
    });
    state.sessions[userId] = [
      {
        id: `sess_${Date.now()}`,
        deviceName: "Web Browser • Active Session",
        location: "Detected via IP",
        ipAddress: "127.0.0.1",
        lastSeenAt: new Date().toISOString(),
        isCurrent: true,
      },
    ];
    state.savedCollections[userId] = [{ id: `col_${Date.now()}`, name: "Saved Items", items: [] }];
    persistStore();
    const accounts = Array.from(new Set([userId, ...currentSession.accountIds]));
    return applySessionCookie(
      NextResponse.json({
        viewer: sanitizeUser(state.users[state.users.length - 1], userId, state),
      }),
      {
        userId,
        actingAsPageId: null,
        accountIds: accounts,
        issuedAt: Date.now(),
      }
    );
  }

  if (body.action === "forgot_password") {
    const email = (body.email ?? "").trim().toLowerCase();
    const found = state.users.find((u) => u.email.toLowerCase() === email);
    if (!found) {
      return NextResponse.json(
        { message: "If that account exists, a reset code was issued (demo code: 482910)." }
      );
    }
    if (body.password && body.password.length >= 6) {
      found.passwordHash = hashPassword(body.password);
      persistStore();
      return NextResponse.json({ message: "Password updated successfully. You can now log in." });
    }
    return NextResponse.json({
      message: `Password reset verified for ${found.email}. Enter a new password to finish.`,
      verified: true,
    });
  }

  if (body.action === "switch_account" && body.targetUserId) {
    const target = state.users.find((u) => u.userId === body.targetUserId);
    if (!target) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }
    const nextSession = {
      userId: target.userId,
      actingAsPageId: null,
      accountIds: Array.from(new Set([target.userId, ...currentSession.accountIds])),
      issuedAt: Date.now(),
    };
    return applySessionCookie(
      NextResponse.json({ viewer: sanitizeUser(target, target.userId, state) }),
      nextSession
    );
  }

  if (body.action === "switch_identity") {
    const nextSession = {
      ...currentSession,
      actingAsPageId: body.pageId ?? null,
      issuedAt: Date.now(),
    };
    return applySessionCookie(
      NextResponse.json({ actingAsPageId: nextSession.actingAsPageId }),
      nextSession
    );
  }

  if (body.action === "logout") {
    const res = NextResponse.json({ loggedOut: true });
    res.cookies.delete(SESSION_COOKIE_NAME);
    return res;
  }

  return NextResponse.json({ error: "Unsupported auth action" }, { status: 400 });
}
