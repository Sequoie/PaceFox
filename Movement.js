import React, { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { WebView } from "@expo/dom-webview";
import { File, Paths } from "expo-file-system";
import {
  buckets,
  daysAgo,
  duration,
  places,
  samples,
  sports,
  videos,
} from "./fieldData";

const {progress} = require("./activity.cjs");
const themes = [
  ["Move", "figure.walk", "Start moving", "#456571", "#d6e3e5", "#edf0ea"],
  [
    "Stats",
    "chart.bar.fill",
    "Activity journal",
    "#80653e",
    "#eddfba",
    "#f6f0e3",
  ],
  [
    "Learn",
    "play.rectangle.fill",
    "Movement library",
    "#91594e",
    "#eed3c8",
    "#f6ede7",
  ],
  [
    "Profile",
    "person.crop.circle",
    "Your profile",
    "#526c56",
    "#dbe4d3",
    "#edf1e7",
  ],
];
const dark = "#303d37",
  muted = "#646e67",
  paper = "#fffcf5";
const motion = React.createContext(false);
function Icon({ name, size = 20, color = dark }) {
  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={color}
      fallback={<Text style={{ color }}>•</Text>}
    />
  );
}
function Tap({ children, onPress, style, label, disabled, selected }) {
  const quiet = React.useContext(motion),
    scale = useRef(new Animated.Value(1)).current;
  function resize(value) {
    if (!quiet)
      Animated.spring(scale, {
        toValue: value,
        speed: 32,
        bounciness: 4,
        useNativeDriver: true,
      }).start();
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => resize(0.966)}
      onPressOut={() => resize(1)}
      style={{ opacity: disabled ? 0.55 : 1 }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
function Label({ children }) {
  return <Text style={s.label}>{children}</Text>;
}
function Heading({ children }) {
  return <Text style={s.heading}>{children}</Text>;
}
function Button({ children, onPress, color = dark, disabled }) {
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      style={[s.button, { backgroundColor: color }]}
    >
      <Text style={s.buttonText}>{children}</Text>
    </Tap>
  );
}
function Chips({ items, value, onChange, color, disabled }) {
  return (
    <View style={s.wrap}>
      {items.map((item) => (
        <Tap
          key={item}
          disabled={disabled}
          selected={item === value}
          onPress={() => onChange(item)}
          style={[s.chip, item === value && { backgroundColor: color }]}
        >
          <Text
            style={{
              color: item === value ? "white" : dark,
              fontWeight: "600",
            }}
          >
            {item}
          </Text>
        </Tap>
      ))}
    </View>
  );
}
function Input({ label, ...rest }) {
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={muted}
      style={s.input}
      {...rest}
    />
  );
}
function Setting({ title, value, change }) {
  return (
    <View style={s.line}>
      <Text style={s.body}>{title}</Text>
      <Switch accessibilityLabel={title} value={value} onValueChange={change} />
    </View>
  );
}
function useLocal(name, initial) {
  const file = React.useMemo(() => new File(Paths.document, name), [name]);
  const [value, set] = useState(() => {
    try {
      return file.exists ? JSON.parse(file.textSync()) : initial;
    } catch {
      return initial;
    }
  });
  const latest = useRef(value);
  function update(next) {
    const result = typeof next === "function" ? next(latest.current) : next;
    if (!file.exists) file.create();
    file.write(JSON.stringify(result));
    latest.current = result;
    set(result);
  }
  return [value, update];
}
function Dock({ tab, choose, bottom, quiet }) {
  const [width, setWidth] = useState(0),
    slide = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const target = (tab * width) / 4;
    if (quiet) {
      slide.setValue(target);
      return;
    }
    const a = Animated.spring(slide, {
      toValue: target,
      damping: 21,
      stiffness: 225,
      mass: 0.8,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [tab, width, quiet]);
  return (
    <View style={[s.dock, { bottom: Math.max(9, bottom - 5) }]}>
      {Platform.OS === "ios" && isLiquidGlassAvailable() ? (
        <GlassView
          colorScheme="light"
          glassEffectStyle="regular"
          style={[StyleSheet.absoluteFill, s.round]}
        />
      ) : (
        <View
          style={[
            StyleSheet.absoluteFill,
            s.round,
            { backgroundColor: "rgba(254,251,243,.94)" },
          ]}
        />
      )}
      <View
        style={s.dockInside}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              s.pill,
              {
                width: width / 4,
                backgroundColor: themes[tab][4],
                transform: [{ translateX: slide }],
              },
            ]}
          />
        )}
        {themes.map(([name, icon], i) => (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === i }}
            onPress={() => choose(i)}
            style={s.tab}
          >
            <Icon name={icon} color={i === tab ? themes[i][3] : muted} />
            <Text
              style={{
                color: i === tab ? themes[i][3] : muted,
                fontSize: 11,
                fontWeight: "700",
              }}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
function Learning({ color }) {
  const [choice, select] = useState(null),
    [filter, setFilter] = useState("All"),
    [failed, fail] = useState(false);
  async function open({ id, aid }) {
    try {
      await Linking.openURL("bilibili://video/" + aid);
    } catch {
      try {
        await Linking.openURL("https://www.bilibili.com/video/" + id + "/");
      } catch {
        Alert.alert(
          "Unable to open Bilibili",
          "Check your connection and try again.",
        );
      }
    }
  }
  return (
    <>
      <Chips
        items={["All", ...videos.map((v) => v.tag)]}
        value={filter}
        color={color}
        onChange={(v) => {
          setFilter(v);
          select(null);
        }}
      />
      {videos
        .filter((v) => filter === "All" || v.tag === filter)
        .map((v, i) => (
          <View key={v.id} style={s.card}>
            <Tap
              label={"Preview " + v.title}
              onPress={() => {
                select(choice === v.id ? null : v.id);
                fail(false);
              }}
              style={[
                s.media,
                {
                  backgroundColor: ["#ebd2c4", "#dadfd0", "#e4dbc7"][
                    videos.indexOf(v)
                  ],
                },
              ]}
            >
              <Icon name={v.symbol} size={48} color={color} />
              <View style={s.play}>
                <Icon
                  name={choice === v.id ? "chevron.up" : "play.fill"}
                  size={16}
                  color={paper}
                />
              </View>
            </Tap>
            <Label>{v.tag.toUpperCase()}　·　BILIBILI</Label>
            <Heading>{v.title}</Heading>
            <Text style={s.body}>{v.note}</Text>
            {choice === v.id && (
              <>
                {!failed && (
                  <WebView
                    style={{ height: 195 }}
                    containerStyle={{ height: 195, flex: 0 }}
                    source={{
                      uri:
                        "https://player.bilibili.com/player.html?bvid=" +
                        v.id +
                        "&autoplay=0",
                    }}
                    onError={() => fail(true)}
                    useExpoModulesBridge={false}
                  />
                )}
                <Text style={s.caption}>
                  {failed
                    ? "Preview unavailable. Open the original video below."
                    : "Original video · " + v.by}
                </Text>
              </>
            )}
            <Tap onPress={() => open(v)} style={s.linkRow}>
              <Text style={[s.link, { color }]}>Watch on Bilibili　↗</Text>
            </Tap>
          </View>
        ))}
    </>
  );
}
function Statistics({ data, color }) {
  const [span, setSpan] = useState(7),
    [picked, pick] = useState(null),
    [detail, show] = useState(null);
  const bars = buckets(data, span),
    period = data.filter((r) => r.day >= bars[0].start && r.day <= daysAgo(0)),
    active = bars[picked];
  const shown = active
    ? period.filter((r) => r.day >= active.start && r.day <= active.end)
    : period;
  const sum = shown.reduce((n, r) => n + r.seconds, 0),
    km = shown.reduce((n, r) => n + r.km, 0);
  const max = Math.max(60, ...bars.map((b) => b.seconds));
  return (
    <>
      <Chips
        items={["7 days", "30 days"]}
        value={span + " days"}
        color={color}
        onChange={(v) => {
          setSpan(parseInt(v));
          pick(null);
          show(null);
        }}
      />
      <View style={s.card}>
        <Label>ACTIVE TIME</Label>
        <Text style={[s.number, { color }]}>
          {Math.round(sum / 60)} <Text style={s.unit}>min</Text>
        </Text>
        <Text style={s.caption}>
          {active
            ? active.start + " – " + active.end
            : "Last " + span + " days"}
          　·　{shown.length} sessions　·　{km.toFixed(1)} km
        </Text>
        <View style={s.chart}>
          {bars.map((b, i) => (
            <Pressable
              key={b.start}
              accessibilityRole="button"
              accessibilityLabel={
                b.start + ", " + Math.round(b.seconds / 60) + " minutes"
              }
              onPress={() => {
                pick(picked === i ? null : i);
                show(null);
              }}
              style={s.column}
            >
              <View
                style={{
                  width: "63%",
                  height: Math.max(3, (92 * b.seconds) / max),
                  backgroundColor: picked === i ? color : "#c6a971",
                  borderRadius: 8,
                }}
              />
              <Text style={s.caption}>{b.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Heading>Workout history</Heading>
      {shown.length === 0 && (
        <Text style={s.body}>No workouts in this period.</Text>
      )}
      {shown.map((r) => (
        <View key={r.id} style={s.card}>
          <Tap
            onPress={() => show(detail === r.id ? null : r.id)}
            style={s.line}
          >
            <View style={{ flex: 1, gap: 5 }}>
              <Label>
                {r.day}
                {r.sample ? "　·　SAMPLE" : ""}
              </Label>
              <Heading>{r.type}</Heading>
              <Text style={s.caption}>{r.place || "No location recorded"}</Text>
            </View>
            <Text style={s.link}>{duration(r.seconds)}　⌄</Text>
          </Tap>
          {detail === r.id && (
            <View style={s.detail}>
              <Text style={s.body}>
                Duration　{duration(r.seconds)}
                {"\n"}Distance　{r.km.toFixed(2)} km
                {r.km > 0
                  ? "\nAverage pace　" +
                    duration(Math.round(r.seconds / r.km)) +
                    " /km"
                  : ""}
                {r.bpm ? "\nSample average heart rate　" + r.bpm + " bpm" : ""}
              </Text>
              {r.sample && (
                <>
                  <Label>HEART RATE　·　SIMULATED</Label>
                  <View
                    accessibilityLabel={
                      "Illustrative heart rate trace, average " +
                      r.bpm +
                      " beats per minute"
                    }
                    style={{
                      flexDirection: "row",
                      height: 48,
                      gap: 3,
                      alignItems: "flex-end",
                    }}
                  >
                    {Array.from({ length: 32 }, (_, i) => (
                      <View
                        key={i}
                        style={{
                          flex: 1,
                          height:
                            24 + Math.sin(i * 0.59) * 9 + Math.sin(i * 1.9) * 6,
                          borderRadius: 3,
                          backgroundColor: "#b58070",
                        }}
                      />
                    ))}
                  </View>
                </>
              )}
              {r.place ? (
                <Tap
                  onPress={() =>
                    Linking.openURL(
                      "https://maps.apple.com/?q=" +
                        encodeURIComponent(r.place + ", Fuzhou, China"),
                    ).catch(() => Alert.alert("Map unavailable"))
                  }
                >
                  <Text style={[s.link, { color }]}>
                    View location on map　↗
                  </Text>
                </Tap>
              ) : null}
            </View>
          )}
        </View>
      ))}
    </>
  );
}
export default function Movement({
  demo,
  email,
  records,
  save,
  analyze,
  leave,
}) {
  const insets = useSafeAreaInsets(),
    [tab, setTab] = useState(0),
    [, , title, color, tint, bg] = themes[tab];
  const [settings, setSettings] = useLocal("pacefox-preferences.json", {
    gentle: false,
    goal: 150,
  });
  const [guest, setGuest] = useLocal("pacefox-demo-workouts.json", []);
  const [systemQuiet, setSystemQuiet] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setSystemQuiet);
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setSystemQuiet,
    );
    return () => sub.remove();
  }, []);
  const quiet = settings.gentle || systemQuiet,
    entrance = useRef(new Animated.Value(1)).current;
  const scroll = useRef(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (quiet) {
      entrance.setValue(1);
      return;
    }
    entrance.setValue(0);
    const a = Animated.spring(entrance, {
      toValue: 1,
      damping: 19,
      stiffness: 178,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [tab, quiet]);
  const [sport, setSport] = useState("Walk"),
    [custom, setCustom] = useState(""),
    [place, setPlace] = useState(places[0]),
    [km, setKm] = useState("");
  const [session, changeSession] = useState(null),
    [now, setNow] = useState(Date.now()),
    [saving, setSaving] = useState(false),
    busy = useRef(false);
  const [review, setReview] = useState(""),
    [thinking, setThinking] = useState(false),
    [message, say] = useState("");
  const data = (demo ? [...guest, ...samples] : [...records]).sort(
    (a, b) => b.day.localeCompare(a.day) || b.id.localeCompare(a.id),
  );
  const daily = settings.daily ?? 30;
  const activity = progress(data, Array.from({length:7}, (_,i)=>daysAgo(6-i)), daily);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const week = data.filter((r) => r.day >= daysAgo(6) && r.day <= daysAgo(0)),
    mins = Math.round(week.reduce((n, r) => n + r.seconds, 0) / 60);
  useEffect(() => {
    if (!session?.start) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [session?.start]);
  const elapsed = (r, t) => r.ms + (r.start ? Math.max(0, t - r.start) : 0);
  function begin() {
    const type = sport === "Custom" ? custom.trim() : sport;
    if (!type) {
      say("Give your activity a name first.");
      return;
    }
    const t = Date.now();
    setKm("");
    say("");
    setNow(t);
    changeSession({
      id: String(t),
      day: daysAgo(0),
      type,
      place,
      start: t,
      ms: 0,
    });
  }
  function pause() {
    const t = Date.now();
    setNow(t);
    changeSession((r) => ({ ...r, ms: elapsed(r, t), start: r.start ? 0 : t }));
  }
  async function finish() {
    if (busy.current) return;
    const distance = Number(km.trim().replace(",", ".")),
      sec = Math.floor(session.ms / 1000);
    if (
      sec < 1 ||
      !Number.isFinite(distance) ||
      distance < 0 ||
      distance > 2000
    ) {
      say("Record at least one second and enter a distance from 0 to 2000 km.");
      return;
    }
    busy.current = true;
    setSaving(true);
    try {
      const item = {
        id: session.id,
        day: session.day,
        type: session.type,
        place: session.place,
        seconds: sec,
        km: distance,
      };
      if (demo)
        setGuest((old) => [item, ...old.filter((r) => r.id !== item.id)]);
      else await save(item);
      changeSession(null);
      setReview("");
      say("Workout saved to your activity journal.");
    } catch (e) {
      say(e.message || "Could not save. Try again.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  const [question,setQuestion] = useState("");
  const generation = useRef(0);
  useEffect(() => {
    generation.current++;
    setReview("");
  }, [settings.goal, records, email]);
  async function getReview(prompt = "") {
    const id = generation.current;
    setReview("");
    setThinking(true);
    try {
      const response = await analyze({goal: settings.goal, question: prompt});
      if (id !== generation.current) return;
      setReview(response.text);
    } catch (e) {
      if (id === generation.current) setReview(e.message || "Check your network and try again.");
    } finally {
      setThinking(false);
    }
  }
  function signOut() {
    if (session) {
      Alert.alert("Workout in progress", "Finish and save it on Move first.");
      return;
    }
    leave().catch(() =>
      Alert.alert("Could not sign out", "Check the connection to your Mac."),
    );
  }
  const nextWorkout = week.length
    ? week.reduce((a, b) => (a.seconds < b.seconds ? a : b))
    : null;
  return (
    <motion.Provider value={quiet}>
      <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top }}>
        <StatusBar barStyle="dark-content" />
        <ScrollView
          ref={scroll}
          bounces
          alwaysBounceVertical
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 14,
            paddingBottom: 105 + insets.bottom,
          }}
        >
          <Animated.View
            style={{
              gap: 16,
              opacity: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [0.78, 1],
              }),
              transform: [
                {
                  translateY: entrance.interpolate({
                    inputRange: [0, 1],
                    outputRange: [13, 0],
                  }),
                },
              ],
            }}
          >
            <View style={s.line}>
              <View style={s.brand}>
                <Image
                  source={require("./assets/pacefox.png")}
                  style={s.mark}
                />
                <Text style={s.link}>PaceFox</Text>
              </View>
              <Text style={s.caption}>
                {demo ? "Fuzhou demo" : "My account"}
              </Text>
            </View>
            <Text accessibilityRole="header" style={s.title}>
              {title}
            </Text>
            {tab === 0 && (
              <>
                <View style={[s.hero, { backgroundColor: tint }]}>
                  <Image
                    source={require("./assets/fuzhou.jpg")}
                    style={s.landscape}
                    resizeMode="cover"
                  />
                  <View style={s.heroFoot}>
                    <View style={{flex:1}}>
                      <Label>TODAY  /  {activity.today.day.slice(5).replace("-", " · ")}</Label>
                      <Text style={[s.number,{color}]}>{Math.floor(activity.today.seconds/60)}<Text style={s.unit}> / {daily} min</Text></Text>
                    </View>
                    <Tap label="Edit daily goal in Profile" onPress={()=>setTab(3)}
                      style={{padding:13,borderRadius:20,backgroundColor:color}}>
                      <Text style={{color:"white",fontWeight:"700"}}>{activity.percent}%</Text>
                    </Tap>
                  </View>
                  <View style={s.track}>
                    <View style={{height:8,width:activity.percent+"%",backgroundColor:color}}/>
                  </View>
                  <Text style={[s.caption,{paddingHorizontal:20,marginTop:10,color:dark}]}>
                    {activity.remaining ? (activity.remaining<60 ? activity.remaining+" sec" : Math.ceil(activity.remaining/60)+" min")+" to go" : "Daily goal reached!"}
                    {"  ·  "+activity.today.count+(activity.today.count===1?" workout":" workouts")}
                  </Text>
                </View>
                <View style={s.card}>
                  <Label>{session ? "SESSION IN PROGRESS" : "WORKOUT"}</Label>
                  <Heading>
                    {session ? session.type : "Choose your activity"}
                  </Heading>
                  {!session ? (
                    <>
                      <Chips
                        items={sports}
                        value={sport}
                        color={color}
                        onChange={setSport}
                      />
                      {sport === "Custom" && (
                        <Input
                          label="Activity name"
                          maxLength={40}
                          value={custom}
                          onChangeText={setCustom}
                        />
                      )}
                      <Label>LOCATION　·　FUZHOU</Label>
                      <Chips
                        items={[...places, "No location"]}
                        value={place || "No location"}
                        color={color}
                        onChange={(p) => setPlace(p === "No location" ? "" : p)}
                      />
                      <Button color={color} onPress={begin}>
                        Start workout　→
                      </Button>
                    </>
                  ) : (
                    <>
                      <Text style={s.number}>
                        {duration(Math.floor(elapsed(session, now) / 1000))}
                      </Text>
                      <Text style={s.caption}>
                        {session.place || "No location"}　·　
                        {session.start ? "Recording" : "Paused"}
                      </Text>
                      <Button disabled={saving} onPress={pause} color={color}>
                        {session.start ? "Pause workout" : "Resume workout"}
                      </Button>
                      {!session.start && (
                        <>
                          <Input
                            label="Distance in km (optional)"
                            value={km}
                            onChangeText={setKm}
                            keyboardType="decimal-pad"
                          />
                          <Button disabled={saving} onPress={finish}>
                            {saving ? "Saving…" : "Finish & save"}
                          </Button>
                        </>
                      )}
                    </>
                  )}
                  {!!message && (
                    <Text accessibilityRole="alert" style={s.caption}>
                      {message}
                    </Text>
                  )}
                </View>
              </>
            )}
            {tab === 1 && (
              <View style={[s.card,{backgroundColor:tint}]}>
                <Label>LAST 7 DAYS</Label>
                <Heading>{activity.active} of 7 days active</Heading>
                <View style={{flexDirection:"row"}}>
                  {activity.days.map(d=>(
                    <View key={d.day} accessible accessibilityLabel={d.day+", "+d.count+" workouts"}
                      style={{flex:1,alignItems:"center",gap:6}}>
                      <Text style={[s.caption,{color:dark}]}>{["Su","Mo","Tu","We","Th","Fr","Sa"][new Date(d.day+"T12:00:00").getDay()]}</Text>
                      <Text style={{width:"90%",maxWidth:36,lineHeight:32,textAlign:"center",
                        overflow:"hidden",borderRadius:16,fontWeight:"700",backgroundColor:d.count?color:paper,
                        color:d.count?"white":dark}}>{Number(d.day.slice(-2))}</Text>
                    </View>
                  ))}
                </View>
                <Text style={[s.caption,{color:dark}]}>Filled dates show saved workouts.</Text>
              </View>
            )}
            {tab === 1 && <Statistics data={data} color={color} />}
            {(tab === 0 || tab === 1) && (
                <View style={[s.card, { backgroundColor: "#dce7e4" }]}>
                  <View style={s.line}>
                    <Label>WEEKLY REVIEW</Label>
                    <Icon name="sparkles" color={color} />
                  </View>
                  <Heading>
                    {demo ? "Your sample week" : "Training insights"}
                  </Heading>
                  <Text style={s.body}>
                    {week.length
                      ? week.length +
                        " workouts in seven days. " +
                        (nextWorkout
                          ? "Your shortest session was " +
                            Math.max(1, Math.round(nextWorkout.seconds / 60)) +
                            " min of " +
                            nextWorkout.type.toLowerCase() +
                            "."
                          : "")
                      : "Your first workout will start your weekly summary."}
                  </Text>
                  <Text style={s.body}>{mins} / {settings.goal} min · Last 7 days</Text>
                  {demo ? (
                    <Text style={s.caption}>
                      Local summary · Sign in to request a DeepSeek review.
                    </Text>
                  ) : (
                    <>
                      <Button
                        color={color}
                        disabled={thinking}
                        onPress={() => getReview()}
                      >
                        {thinking ? "Analyzing…" : "Analyze with DeepSeek"}
                      </Button>
                      <Text style={s.caption}>
                        DeepSeek receives two 7-day summaries, including walking time, your goal and any question you send. Avoid personal details.
                      </Text>
                      <Input label="Ask about your last 14 days" value={question}
                        onChangeText={setQuestion} maxLength={240} />
                      <Button color={color} disabled={thinking || !question.trim()}
                        onPress={() => getReview(question.trim())}>Ask DeepSeek</Button>
                      <Button color={color} disabled={thinking}
                        onPress={() => getReview("Compare my walking time over the two 7-day periods.")}>
                        Compare walking time
                      </Button>
                      {!!review && <Text style={s.body}>{review}</Text>}
                    </>
                  )}
                </View>
            )}
            {tab === 2 && <Learning color={color} />}
            {tab === 3 && (
              <>
                <View style={[s.card, { backgroundColor: tint }]}>
                  <Image
                    source={require("./assets/pacefox.png")}
                    style={{ width: 65, height: 65, borderRadius: 22 }}
                  />
                  <Heading>{demo ? "Demo explorer" : email}</Heading>
                  <Text style={s.body}>
                    {demo
                      ? "Fuzhou sample journal"
                      : "Personal workout journal"}
                  </Text>
                </View>
                <View style={s.card}>
                  <Label>DAILY GOAL</Label>
                  <Heading>{daily} minutes</Heading>
                  <Chips items={["15","20","30","45","60"]} value={String(daily)}
                    color={color} onChange={v=>setSettings({...settings,daily:Number(v)})}/>
                  <Text style={s.caption}>Saved on this device. Your weekly goal stays separate.</Text>
                </View>
                <View style={s.card}>
                  <Label>WEEKLY GOAL</Label>
                  <Heading>{settings.goal} minutes</Heading>
                  <Chips
                    items={["90", "150", "210", "300"]}
                    value={String(settings.goal)}
                    color={color}
                    onChange={(v) =>
                      setSettings({ ...settings, goal: Number(v) })
                    }
                  />
                </View>
                <View style={s.card}>
                  <Setting
                    title="Reduce animations"
                    value={settings.gentle}
                    change={(v) => setSettings({ ...settings, gentle: v })}
                  />
                  <Text style={s.caption}>
                    System Reduce Motion is also respected.
                  </Text>
                </View>
                <Button color={color} onPress={signOut}>
                  {demo ? "Leave demo" : "Sign out"}
                </Button>
              </>
            )}
          </Animated.View>
        </ScrollView>
        <Dock tab={tab} choose={setTab} bottom={insets.bottom} quiet={quiet} />
      </View>
    </motion.Provider>
  );
}
const s = StyleSheet.create({
  title: {
    fontSize: 39,
    letterSpacing: -1.8,
    lineHeight: 46,
    fontWeight: "700",
    color: dark,
  },
  heading: {
    fontSize: 23,
    letterSpacing: -0.7,
    fontWeight: "650",
    color: dark,
  },
  label: {
    fontSize: 10.5,
    letterSpacing: 1.6,
    color: muted,
    fontWeight: "700",
  },
  caption: { fontSize: 13, lineHeight: 20, color: muted },
  body: { fontSize: 16, lineHeight: 24, color: dark },
  line: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  mark: { width: 31, height: 31, borderRadius: 11 },
  card: {
    backgroundColor: paper,
    borderRadius: 26,
    padding: 20,
    gap: 13,
    borderWidth: 1,
    borderColor: "#ffffffbb",
  },
  hero: { borderRadius: 27, overflow: "hidden", paddingBottom: 17 },
  landscape: { width: "100%", height: 98 },
  heroFoot: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginHorizontal: 20,
    backgroundColor: "#bed0cd",
  },
  number: {
    fontSize: 44,
    color: dark,
    letterSpacing: -2,
    fontWeight: "650",
    fontVariant: ["tabular-nums"],
  },
  unit: { fontSize: 22, letterSpacing: -0.5, fontWeight: "500" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: "#eae9df",
  },
  button: { padding: 14, borderRadius: 18, alignItems: "center" },
  buttonText: { color: "white", fontSize: 16, fontWeight: "650" },
  input: {
    padding: 13,
    borderRadius: 12,
    backgroundColor: "#f0eee5",
    color: dark,
    fontSize: 16,
  },
  link: { color: dark, fontWeight: "650", fontSize: 15 },
  linkRow: { paddingVertical: 5 },
  chart: { height: 125, flexDirection: "row", alignItems: "flex-end", gap: 5 },
  column: {
    flex: 1,
    alignItems: "center",
    gap: 5,
    justifyContent: "flex-end",
    height: "100%",
  },
  detail: {
    gap: 12,
    borderTopWidth: 1,
    borderColor: "#e1dccf",
    paddingTop: 13,
  },
  media: {
    height: 96,
    borderRadius: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  play: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#835e53",
  },
  dock: {
    position: "absolute",
    alignSelf: "center",
    width: "88%",
    maxWidth: 430,
    padding: 6,
    borderRadius: 36,
    shadowColor: "#3b4037",
    shadowOpacity: 0.17,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    borderWidth: 1,
    borderColor: "#ffffffad",
  },
  round: { borderRadius: 36, overflow: "hidden" },
  dockInside: { flexDirection: "row", height: 52 },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  pill: { position: "absolute", top: 0, bottom: 0, borderRadius: 28 },
});
