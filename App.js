import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  TextInput,
  Pressable,
  Linking,
  useWindowDimensions,
  StyleSheet,
  Animated,
  Easing,
  AccessibilityInfo,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import Constants from "expo-constants";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Movement from "./Movement";
const host = Constants.expoConfig?.hostUri?.split(":")[0] || "127.0.0.1";
const base =
  process.env.EXPO_PUBLIC_API_URL ||
  `http://${host}:${process.env.EXPO_PUBLIC_API_PORT || 4100}`;
const motto = Array.from("Keep moving. Keep living.");
const foxIcon = require("./assets/pacefox.png");

function LoginScreen({
  email,
  password,
  setEmail,
  setPassword,
  authenticate,
  explore,
  message,
  clearMessage,
}) {
  const { width, height } = useWindowDimensions();
  const compact = height < 740;
  const [register, setRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [typed, setTyped] = useState(0);
  const [formVisible, setFormVisible] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(null);
  const entrance = useRef(new Animated.Value(0)).current;
  const caret = useRef(new Animated.Value(1)).current;
  const orbit = useRef(new Animated.Value(0)).current;
  const passwordInput = useRef(null);
  const submitting = useRef(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (alive) setReduceMotion(enabled);
      })
      .catch(() => {
        if (alive) setReduceMotion(false);
      });
    const listener = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      alive = false;
      listener.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion !== false) {
      if (reduceMotion) {
        setTyped(motto.length);
        entrance.setValue(1);
        setFormVisible(true);
      }
      return;
    }
    setTyped(0);
    setFormVisible(false);
    entrance.setValue(0);
    let next = 0;
    let timeout;
    let completed = false;
    const typeNext = () => {
      next += 1;
      setTyped(next);
      if (next < motto.length) {
        timeout = setTimeout(typeNext, motto[next - 1] === "." ? 155 : 43);
      } else {
        completed = true;
        cursor.stop();
        caret.setValue(0.55);
        setFormVisible(true);
        arrive.start();
      }
    };
    const arrive = Animated.spring(entrance, {
      toValue: 1,
      damping: 15,
      stiffness: 130,
      mass: 0.78,
      useNativeDriver: true,
    });
    const cursor = Animated.loop(
      Animated.sequence([
        Animated.timing(caret, {
          toValue: 0.22,
          duration: 420,
          useNativeDriver: true,
        }),
        Animated.timing(caret, {
          toValue: 1,
          duration: 420,
          useNativeDriver: true,
        }),
      ]),
    );
    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(orbit, {
          toValue: 1,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(orbit, {
          toValue: 0,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    timeout = setTimeout(typeNext, 250);
    cursor.start();
    float.start();
    return () => {
      clearTimeout(timeout);
      arrive.stop();
      if (!completed) cursor.stop();
      float.stop();
    };
  }, [reduceMotion, caret, entrance, orbit]);

  async function submit() {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    try {
      await authenticate(register ? "/register" : "/login");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const action = register ? "Create account" : "Sign in";
  const appear = reduceMotion
    ? undefined
    : {
        opacity: entrance.interpolate({
          inputRange: [0, 0.8, 1],
          outputRange: [0, 1, 1],
          extrapolate: "clamp",
        }),
        transform: [
          {
            translateY: entrance.interpolate({
              inputRange: [0, 1],
              outputRange: [24, 0],
            }),
          },
          {
            scale: entrance.interpolate({
              inputRange: [0, 1],
              outputRange: [0.975, 1],
            }),
          },
        ],
      };

  return (
    <SafeAreaView style={login.page}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={login.keyboard}
      >
        <ScrollView
          bounces
          alwaysBounceVertical
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[login.scroll, compact && login.scrollCompact]}
        >
          <View style={[login.shell, compact && login.shellCompact]}>
            <View style={[login.hero, compact && login.heroCompact]}>
              <View style={login.brandRow}>
                <Animated.View
                  style={[
                    login.mark,
                    {
                      transform: [
                        {
                          translateY: orbit.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, -4],
                          }),
                        },
                        {
                          rotate: orbit.interpolate({
                            inputRange: [0, 1],
                            outputRange: ["0deg", "-5deg"],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <Image
                    source={foxIcon}
                    style={login.markImage}
                    resizeMode="cover"
                    accessible={false}
                  />
                </Animated.View>
                <Text style={login.brand}>PaceFox</Text>
              </View>
              <View
                style={login.terminal}
                accessible
                accessibilityLabel={motto.join("")}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[login.motto, { fontSize: width < 360 ? 16 : 19 }]}
                >
                  {motto.slice(0, typed).join("")}
                </Text>
                <Animated.View style={[login.caret, { opacity: caret }]} />
              </View>
            </View>

            <Animated.View
              style={[login.form, appear]}
              pointerEvents={formVisible ? "auto" : "none"}
              accessibilityElementsHidden={!formVisible}
              importantForAccessibility={
                formVisible ? "auto" : "no-hide-descendants"
              }
            >
              <Text accessibilityRole="header" style={login.heading}>
                {register ? "Create your account" : "Welcome back"}
              </Text>
              <View style={login.fieldGroup}>
                <Text style={login.label}>Email address</Text>
                <TextInput
                  accessibilityLabel="Email address"
                  style={login.input}
                  placeholder="you@example.com"
                  placeholderTextColor="#6d746a"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordInput.current?.focus()}
                  selectionColor="#859584"
                />
              </View>
              <View style={login.fieldGroup}>
                <Text style={login.label}>Password</Text>
                <View style={login.passwordBox}>
                  <TextInput
                    ref={passwordInput}
                    accessibilityLabel="Password"
                    style={login.passwordInput}
                    placeholder="At least 8 characters"
                    placeholderTextColor="#6d746a"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={
                      register ? "new-password" : "current-password"
                    }
                    returnKeyType="go"
                    onSubmitEditing={submit}
                    selectionColor="#859584"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword ? "Hide password" : "Show password"
                    }
                    accessibilityState={{ selected: showPassword }}
                    onPress={() => setShowPassword((value) => !value)}
                    style={login.reveal}
                  >
                    <Text style={login.link}>
                      {showPassword ? "Hide" : "Show"}
                    </Text>
                  </Pressable>
                </View>
              </View>
              {!!message && (
                <Text accessibilityRole="alert" style={login.error}>
                  {message}
                </Text>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: pending }}
                disabled={pending}
                onPress={submit}
                style={({ pressed }) => [
                  login.submit,
                  pressed && login.pressed,
                  pending && login.pending,
                ]}
              >
                <Text style={login.submitText}>
                  {pending ? "Please wait…" : action}
                </Text>
                <Text
                  style={login.arrow}
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                >
                  →
                </Text>
              </Pressable>
              <View style={login.switchRow}>
                <Text style={login.support}>
                  {register ? "Already have an account?" : "New to PaceFox?"}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={pending}
                  hitSlop={8}
                  onPress={() => {
                    clearMessage();
                    setRegister((value) => !value);
                  }}
                >
                  <Text style={login.link}>
                    {register ? "Sign in" : "Create an account"}
                  </Text>
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={explore}
                style={{ alignSelf: "center", padding: 10 }}
              >
                <Text style={login.link}>Explore the Fuzhou demo →</Text>
              </Pressable>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const login = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#eee9df" },
  keyboard: { flex: 1 },
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 23,
    paddingVertical: 22,
  },
  scrollCompact: { paddingVertical: 10 },
  shell: { width: "100%", maxWidth: 430, gap: 22 },
  shellCompact: { gap: 14 },
  hero: { paddingHorizontal: 6, paddingTop: 5, gap: 12 },
  heroCompact: { gap: 9 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 13 },
  mark: {
    width: 60,
    height: 60,
    borderRadius: 19,
    overflow: "hidden",
    backgroundColor: "#f9f7f4",
    borderWidth: 1,
    borderColor: "#ddd3c8",
  },
  markImage: { width: "100%", height: "100%" },
  brand: {
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: -1.8,
    color: "#3f4941",
  },
  terminal: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 34,
    gap: 4,
  },
  motto: {
    flexShrink: 1,
    color: "#59675d",
    fontWeight: "500",
    letterSpacing: 0.15,
    lineHeight: 27,
  },
  caret: { width: 2, height: 18, borderRadius: 1, backgroundColor: "#996751" },
  form: {
    padding: 23,
    backgroundColor: "#faf7f1",
    borderRadius: 27,
    borderWidth: 1,
    borderColor: "#dfd8cc",
  },
  heading: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -1.5,
    color: "#38433a",
    marginBottom: 17,
  },
  fieldGroup: { gap: 7, marginBottom: 13 },
  label: { color: "#4e5a50", fontSize: 13, fontWeight: "600" },
  input: {
    minHeight: 49,
    color: "#303b34",
    backgroundColor: "#f3efe7",
    borderWidth: 1,
    borderColor: "#ded6c9",
    paddingHorizontal: 13,
    borderRadius: 13,
    fontSize: 16,
  },
  passwordBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3efe7",
    borderWidth: 1,
    borderColor: "#ded6c9",
    borderRadius: 13,
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 47,
    paddingHorizontal: 13,
    borderRadius: 13,
    color: "#303b34",
    fontSize: 16,
  },
  reveal: { minHeight: 44, paddingHorizontal: 13, justifyContent: "center" },
  submit: {
    minHeight: 51,
    marginTop: 5,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: "#697d6e",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.88 },
  pending: { opacity: 0.64 },
  submitText: { color: "#fffdf8", fontWeight: "700", fontSize: 16 },
  arrow: { color: "#fffdf8", fontSize: 20, lineHeight: 23 },
  switchRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 17,
    paddingVertical: 4,
  },
  support: { color: "#5c655b", fontSize: 13 },
  link: { color: "#785341", fontSize: 13, fontWeight: "650" },
  error: { color: "#913e38", marginBottom: 8, fontSize: 13, lineHeight: 18 },
});

export default function App() {
  const [token, T] = useState(""),
    [email, E] = useState(""),
    [pw, P] = useState(""),
    [msg, M] = useState(""),
    [records, R] = useState([]),
    [demo, setDemo] = useState(false);
  async function api(path, body, key = token) {
    const res = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + key,
        "X-PaceFox-Test": process.env.EXPO_PUBLIC_TEST_SESSION || "",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json();
    if (!res.ok) throw Object.assign(Error(data.error), { status: res.status });
    return data;
  }
  async function auth(path) {
    M("");
    try {
      const data = await api(path, { email, password: pw });
      const list = await api("/workouts", null, data.token);
      T(data.token);
      R(list);
      P("");
    } catch (error) {
      const messages = {
        400: "Enter a valid email and a password of 8–128 characters.",
        401: "The email or password is incorrect.",
        409: "An account already exists for this email.",
      };
      M(
        messages[error.status] ||
          "Unable to sign in. Please check your connection and try again.",
      );
    }
  }
  function leave() {
    T("");
    setDemo(false);
    R([]);
    M("");
  }
  return (
    <SafeAreaProvider>
      {!token && !demo ? (
        <LoginScreen
          email={email}
          password={pw}
          setEmail={E}
          setPassword={P}
          authenticate={auth}
          message={msg}
          clearMessage={() => M("")}
          explore={() => setDemo(true)}
        />
      ) : (
        <Movement
          demo={demo}
          email={email}
          records={records}
          save={async (record) => {
            await api("/workouts", record);
            R(await api("/workouts"));
          }}
          analyze={(payload) => api("/insight", payload)}
          leave={async () => {
            if (token) await api("/logout", {});
            leave();
          }}
        />
      )}
    </SafeAreaProvider>
  );
}
