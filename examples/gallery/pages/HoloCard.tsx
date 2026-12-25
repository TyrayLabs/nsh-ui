import type { SliderValue } from "nsh/base";
import { Image, signal, Text, View } from "nsh";
import { Button, HoloCard, type HoloFoil, type HoloFrame, HoloCardLayer, Icon, QRCode, Slider } from "tyray-nsh-ui";
import { CardBack, CreatureCard, creatures } from "./cards/creatures";
import { type GalleryPage, Row, Section } from "./section";

/** 收藏图鉴：大卡、介绍、换卡、翻面和抽卡。 */
function CollectionScene() {
  const at = signal(0);
  const flipped = signal(false);
  const drawing = signal(false);
  const now = () => creatures[at()];
  const show = (index: number) => {
    if (drawing() || index === at()) return;
    drawing.set(true);
    // 先翻到背面，换好牌再翻回来。
    flipped.set(true);
    setTimeout(() => at.set(index), 420);
    setTimeout(() => {
      flipped.set(false);
      drawing.set(false);
    }, 620);
  };
  const draw = () => {
    const others = creatures.map((_, i) => i).filter((i) => i !== at());
    show(others[Math.floor(Math.random() * others.length)]);
  };
  return (
    <View class="w-full overflow-hidden rounded-2xl bg-[#08080d] @container/collection">
      {/* 环境光，跟着卡变色。 */}
      <View
        class="pointer-events-none absolute top-[38%] left-[26%] size-px opacity-45 transition-all duration-700 motion-reduce:transition-none"
        style={{ boxShadow: `0 0 220px 170px ${now().color}` }}
      />
      <View class="items-center gap-10 p-6 @2xl/collection:flex-row @2xl/collection:gap-12 @2xl/collection:p-12">
        <CreatureCard testID="featured" creature={now()} large idle flipped={flipped()} class="w-72" />
        <View class="w-full min-w-0 gap-6 @2xl/collection:flex-1">
          <View class="gap-2">
            <Text class="text-xs font-medium tracking-widest text-white/50">群星纪 · 第一弹</Text>
            <Text testID="featured-name" class="text-4xl font-semibold tracking-tight text-white">
              {now().name}
            </Text>
            <Text class="text-base text-white/70">{now().title}</Text>
          </View>
          <Text class="text-sm leading-relaxed text-white/60">{now().story}</Text>
          <View class="gap-3">
            {[0, 1, 2].map((i) => (
              <View class="flex-row items-center gap-3">
                <Text class="w-8 text-xs text-white/50">{now().stats[i][0]}</Text>
                <View class="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <View
                    class="h-full rounded-full transition-all duration-500 motion-reduce:transition-none"
                    style={{ width: `${now().stats[i][1]}%`, backgroundColor: now().color }}
                  />
                </View>
                <Text class="w-6 text-right text-xs text-white/70 tabular-nums">{now().stats[i][1]}</Text>
              </View>
            ))}
          </View>
          <View class="flex-row gap-2">
            <Button testID="draw" class="bg-white text-black hover:bg-white/85" disabled={drawing()} onPress={draw}>
              抽一张
            </Button>
            <Button
              testID="flip"
              variant="ghost"
              class="text-white hover:bg-white/10 dark:hover:bg-white/10"
              disabled={drawing()}
              onPress={() => flipped.set(!flipped())}
            >
              {flipped() && !drawing() ? "看正面" : "看背面"}
            </Button>
          </View>
        </View>
      </View>
      <View class="flex-row justify-center gap-1.5 border-t border-white/10 bg-white/3 p-4 @md/collection:gap-2">
        {creatures.map((creature, i) => (
          <View
            testID={`pick-${creature.id}`}
            role="button"
            accessibilityLabel={`看${creature.name}`}
            accessibilityState={{ selected: at() === i }}
            onPress={() => show(i)}
            class="aspect-5/7 w-10 overflow-hidden @md/collection:w-14 rounded-md border-2 border-transparent opacity-55 outline-none transition-all duration-200 motion-reduce:transition-none hover:opacity-100 focus-visible:ring-3 focus-visible:ring-white/60 selected:opacity-100"
            style={at() === i ? { borderColor: creature.color } : undefined}
          >
            <Image src={creature.small} class="size-full rounded-sm object-cover" />
          </View>
        ))}
      </View>
    </View>
  );
}

const frameNames: Record<string, string> = { gold: "金", silver: "银", black: "黑", prism: "彩", none: "没有" };

/** 会员卡的底：深色渐变加两道弧光。闪膜只认图片和纯色，渐变要画成图片。 */
const midnight = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#262a42"/><stop offset=".5" stop-color="#0f1018"/><stop offset="1" stop-color="#2c2340"/></linearGradient><radialGradient id="b" cx=".85" cy=".1" r=".9"><stop stop-color="#8ea2ff" stop-opacity=".4"/><stop offset="1" stop-color="#8ea2ff" stop-opacity="0"/></radialGradient></defs><rect width="320" height="200" fill="url(#a)"/><rect width="320" height="200" fill="url(#b)"/><g fill="none" stroke="#fff" stroke-opacity=".12"><circle cx="300" cy="210" r="120"/><circle cx="300" cy="210" r="170"/><circle cx="300" cy="210" r="220"/></g></svg>',
)}`;

/** 黑金会员卡：按一下翻到背面的会员码。 */
function MemberCard() {
  const turned = signal(false);
  return (
    <HoloCard
      testID="member"
      class="aspect-8/5 w-80"
      foil="laser"
      strength={0.5}
      frame="black"
      frameWidth={3}
      glow="#8ea2ff"
      flipped={turned()}
      onPress={() => turned.set(!turned())}
      accessibilityLabel={turned() ? "会员卡背面，按一下看正面" : "会员卡，按一下看背面"}
      backdrop={<Image src={midnight} class="size-full object-cover" />}
      back={
        <View class="flex-1 flex-row items-center gap-4 bg-[#101118] p-5">
          <QRCode value="https://tyraylabs.github.io/tyray-nsh-ui/?page=holo-card" size={104} bordered={false} accessibilityLabel="会员码" />
          <View class="min-w-0 flex-1 gap-1">
            <Text class="text-sm font-medium text-white">到店出示</Text>
            <Text class="text-xs leading-relaxed text-white/60">每次消费自动积分，有效期到 2027 年 12 月。</Text>
          </View>
        </View>
      }
    >
      <HoloCardLayer depth={0.7} class="justify-between p-5">
        <View class="flex-row items-start justify-between">
          <Text class="text-lg font-semibold tracking-tight text-white">远山俱乐部</Text>
          <Text class="text-xs font-medium tracking-widest text-white/70">BLACK</Text>
        </View>
        <View class="h-7 w-10 rounded-md bg-linear-to-br from-[#f3dfa0] to-[#a87b2a]" />
        <View class="flex-row items-end justify-between">
          <View class="gap-1">
            <Text class="font-mono text-base tracking-wider text-white">6214 •••• 8086</Text>
            <Text class="text-xs text-white/60">林晓</Text>
          </View>
          <Text class="text-xs text-white/60">自 2019</Text>
        </View>
      </HoloCardLayer>
    </HoloCard>
  );
}

/** 成就徽章：方形，图标浮起来。 */
function Medal(props: { name: string; detail: string; foil: HoloFoil; frame: HoloFrame; from: string; to: string; icon: "sparkles" | "badge-check" | "heart" }) {
  return (
    <View class="items-center gap-3">
      <HoloCard
        class="aspect-square w-32"
        foil={props.foil}
        frame={props.frame}
        frameWidth={5}
        tilt={20}
        glow={props.from}
        accessibilityLabel={`成就：${props.name}`}
        backdrop={<View class="flex-1" style={{ backgroundColor: props.to }}><View class="flex-1 opacity-80" style={{ backgroundColor: props.from }} /></View>}
      >
        <HoloCardLayer depth={1.6} class="items-center justify-center">
          <Icon name={props.icon} class="size-14 tint-white" />
        </HoloCardLayer>
      </HoloCard>
      <View class="items-center gap-0.5">
        <Text class="text-sm font-medium text-foreground">{props.name}</Text>
        <Text class="text-xs text-muted-foreground">{props.detail}</Text>
      </View>
    </View>
  );
}

function HoloCards() {
  const strength = signal(0.85);
  const tilt = signal(14);
  const number = (value: SliderValue) => value as number;
  const [whale, lion, , owl] = creatures;
  return (
    <View class="gap-8">
      <Section title="六种闪法">
        <View class="flex-row flex-wrap gap-4 sm:gap-6">
          {creatures.map((creature) => (
            <View class="items-center gap-3">
              <CreatureCard testID={`foil-${creature.foil}`} creature={creature} detail="plain" class="w-40 sm:w-46" />
              <Text class="text-sm text-muted-foreground">{`${creature.foil} ${creature.foilName}`}</Text>
            </View>
          ))}
        </View>
      </Section>
      <Section title="不止是卡牌">
        <View class="flex-row flex-wrap items-start gap-8">
          <View class="items-center gap-3">
            <MemberCard />
            <Text class="text-sm text-muted-foreground">会员卡，按一下翻面</Text>
          </View>
          <Row>
            <Medal name="连续百日" detail="2026 年 9 月" foil="burst" frame="gold" from="#d97706" to="#7c2d12" icon="sparkles" />
            <Medal name="首席测评" detail="写了 50 条" foil="crystal" frame="silver" from="#2563eb" to="#0f172a" icon="badge-check" />
            <Medal name="人气之星" detail="1 万次喜欢" foil="rainbow" frame="prism" from="#db2777" to="#4c0519" icon="heart" />
          </Row>
        </View>
      </Section>
      <Section title="边框">
        <View class="flex-row flex-wrap gap-6">
          {(["gold", "silver", "black", "prism", "none"] as const).map((frame) => (
            <View class="items-center gap-3">
              <HoloCard
                frame={frame}
                foil="cosmos"
                class="w-28"
                accessibilityLabel={`${frameNames[frame]}色边框`}
                backdrop={<Image src={whale.scene} class="size-full object-cover" />}
              />
              <Text class="text-sm text-muted-foreground">{`${frame} ${frameNames[frame]}`}</Text>
            </View>
          ))}
        </View>
      </Section>
      <Section title="强度和倾斜">
        <View class="flex-row flex-wrap items-center gap-8">
          <CreatureCard creature={lion} strength={strength()} tilt={tilt()} class="w-56" />
          <View class="w-56 gap-6">
            <View class="gap-3">
              <Text class="text-sm text-muted-foreground tabular-nums">{`闪膜 ${Math.round(strength() * 100)}%`}</Text>
              <Slider min={0} max={1} step={0.05} value={strength()} onChange={({ value }) => strength.set(number(value))} accessibilityLabel="闪膜强度" />
            </View>
            <View class="gap-3">
              <Text class="text-sm text-muted-foreground tabular-nums">{`最多倾斜 ${tilt()}°`}</Text>
              <Slider min={0} max={30} value={tilt()} onChange={({ value }) => tilt.set(number(value))} accessibilityLabel="倾斜角度" />
            </View>
          </View>
        </View>
      </Section>
      <Section title="分层">
        <View class="flex-row flex-wrap items-center gap-8">
          <HoloCard foil="crystal" glow={owl.color} class="w-56" accessibilityLabel="分层的卡" backdrop={<Image src={owl.scene} class="size-full object-cover" />}>
            <HoloCardLayer depth={-1}>
              <View class="absolute top-6 left-6 size-20 rounded-full bg-white/25" />
            </HoloCardLayer>
            <HoloCardLayer depth={2.4} shine={0.4}>
              <Image src={owl.art} class="size-full object-contain" />
            </HoloCardLayer>
          </HoloCard>
          <Text class="w-56 text-sm leading-relaxed text-muted-foreground">
            背景铺闪膜，主体放进 HoloCardLayer。depth 越大浮得越高，负数往里沉；shine 让主体身上也带一点闪。
          </Text>
        </View>
      </Section>
      <Section title="没有闪膜，和卡背">
        <Row>
          <HoloCard foil="none" class="w-40" accessibilityLabel="没有闪膜的卡" backdrop={<Image src={lion.scene} class="size-full object-cover" />} />
          <HoloCard foil="gold" frame="gold" strength={0.6} class="w-40" accessibilityLabel="卡背" backdrop={<CardBack />} />
        </Row>
      </Section>
    </View>
  );
}

export const holoCardPage: GalleryPage = {
  id: "holo-card",
  title: "闪卡 HoloCard",
  description: "跟着指针倾斜、反光的卡片，像收藏用的闪卡。",
  Showcase: CollectionScene,
  Content: HoloCards,
};
