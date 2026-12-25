import { signal, Text, View } from "nsh";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Icon,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "tyray-nsh-ui";
import { type GalleryPage, Scene, Section } from "./section";

const documents = ["产品路线图", "十二月预算", "客户访谈记录"];

/** 搜索文档，没有结果时说明下一步。 */
function SearchScene() {
  const word = signal("季度总结");
  const found = () => documents.filter((name) => name.includes(word().trim()));
  return (
    <Scene class="max-w-lg">
      <View class="border-b border-border p-3">
        <InputGroup>
          <InputGroupInput
            accessibilityLabel="搜索文档"
            placeholder="搜索文档"
            value={word()}
            onChange={({ value }) => word.set(value)}
          />
          <InputGroupAddon>
            <Icon name="search" />
          </InputGroupAddon>
        </InputGroup>
      </View>
      <View class="min-h-64 justify-center">
        {found().length ? (
          <View class="flex-1 p-2">
            {found().map((name) => (
              <View class="flex-row items-center gap-3 px-3 py-2.5">
                <Icon name="file-text" class="size-4 tint-muted-foreground" />
                <Text class="text-sm text-card-foreground">{name}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon name="file-search" />
              </EmptyMedia>
              <EmptyTitle>{`没有叫“${word().trim()}”的文档`}</EmptyTitle>
              <EmptyDescription>可能在别人的文件夹里，也可能还没写。</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <View class="flex-row gap-2">
                <Button size="sm">新建这份文档</Button>
                <Button size="sm" variant="outline" onPress={() => word.set("")}>
                  看全部文档
                </Button>
              </View>
            </EmptyContent>
          </Empty>
        )}
      </View>
    </Scene>
  );
}

function Empties() {
  return (
    <View class="gap-8">
      <Section title="带操作">
        <Empty testID="empty">
          <EmptyHeader>
            <EmptyMedia variant="icon" testID="empty-media">
              <Icon name="folder-plus" />
            </EmptyMedia>
            <EmptyTitle>还没有项目</EmptyTitle>
            <EmptyDescription>新建一个项目，或者导入已有的文件夹。</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <View class="flex-row gap-2">
              <Button>新建项目</Button>
              <Button variant="outline">导入</Button>
            </View>
          </EmptyContent>
        </Empty>
      </Section>
      <Section title="虚线框">
        <Empty class="border border-dashed border-border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="upload" />
            </EmptyMedia>
            <EmptyTitle>没有上传过文件</EmptyTitle>
            <EmptyDescription>单个文件最大 200 MB。</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" size="sm">
              选择文件
            </Button>
          </EmptyContent>
        </Empty>
      </Section>
      <Section title="只有文字">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>没有找到“月度报表”</EmptyTitle>
            <EmptyDescription>换个关键词，或者检查有没有打错字。</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </Section>
    </View>
  );
}

export const emptyPage: GalleryPage = {
  id: "empty",
  title: "空状态 Empty",
  description: "没有内容时，说明原因和下一步。",
  Showcase: SearchScene,
  Content: Empties,
};
