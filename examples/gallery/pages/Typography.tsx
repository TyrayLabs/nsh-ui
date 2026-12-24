import { View } from "nsh";
import { Blockquote, InlineCode, Typography, TypographyList, type TypographyVariant } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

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
  Content: Texts,
};
