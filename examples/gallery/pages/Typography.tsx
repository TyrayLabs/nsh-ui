import { View } from "nsh";
import { Blockquote, InlineCode, Typography, TypographyList, type TypographyVariant } from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

/** 一篇文章的排版。 */
function ArticleScene() {
  return (
    <Scene class="max-w-xl gap-5 px-10 py-9">
      <View class="gap-2">
        <Typography variant="h2" class="border-b-0 pb-0">
          一个人走完北坡
        </Typography>
        <Typography variant="muted">林晓，12 月 20 日，大约 6 分钟读完</Typography>
      </View>
      <Typography variant="lead">出发前，我以为难的是上坡。</Typography>
      <Typography>
        第一天走了 14 公里，脚没事，肩膀先疼了。背包里有一半的东西直到下山都没有用过，包括那本一页没翻的书。
      </Typography>
      <Blockquote>带得少一点，看见的就多一点。</Blockquote>
      <Typography>第二天我把能寄走的都寄走了，只留下三样：</Typography>
      <TypographyList items={["一件挡风的外套", "两瓶水", "一张纸质地图"]} />
    </Scene>
  );
}

const samples: [TypographyVariant, string][] = [
  ["h1", "一级标题：山里的一周"],
  ["h2", "二级标题：出发之前"],
  ["h3", "三级标题：准备装备"],
  ["h4", "四级标题：背包清单"],
  ["lead", "导语：第一次一个人进山，学到的比想象的多。"],
  ["p", "正文：清晨五点出发，雾还没有散。走到半山腰时太阳才从云里出来，把整条山脊照成金色。"],
  ["large", "大字：全程 42 公里"],
  ["small", "小字：拍摄于北坡观景台"],
  ["muted", "辅助文字：最后更新于 12 月 20 日"],
];

function Texts() {
  return (
    <View class="gap-8">
      <Section title="文字">
        {samples.map(([variant, text]) => (
          <Typography variant={variant} testID={`type-${variant}`}>
            {text}
          </Typography>
        ))}
      </Section>
      <Section title="引用、列表和行内代码">
        <Blockquote>走得慢一点，才看得清路边的花。</Blockquote>
        <TypographyList items={["带够两天的水", "提前下载离线地图", "把行程告诉朋友"]} />
        <Typography>
          安装依赖时运行 <InlineCode>nsh add</InlineCode>，不需要其他工具。
        </Typography>
      </Section>
    </View>
  );
}

export const typographyPage: GalleryPage = {
  id: "typography",
  title: "排版 Typography",
  description: "文章里的标题、正文、引用和列表。",
  Showcase: ArticleScene,
  Content: Texts,
};
