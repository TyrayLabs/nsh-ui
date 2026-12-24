import { View } from "nsh";
import { Icon, Spinner, Trace, TraceCollapsible, TraceDescription, TraceLine, TraceTitle } from "nsh-ui";
import { type GalleryPage, Section } from "./section";

function Traces() {
  return (
    <View class="gap-8">
      <Section title="一步一步">
        <Trace>
          <TraceCollapsible
            testID="thought"
            trigger={
              <TraceLine>
                <Icon name="brain" />
                <TraceTitle>想了 5 秒</TraceTitle>
              </TraceLine>
            }
          >
            用户想要两天的行程，先确认季节和交通，再按距离安排景点。
          </TraceCollapsible>
          <TraceCollapsible
            defaultOpen
            testID="search"
            trigger={
              <TraceLine>
                <Icon name="globe" />
                <TraceTitle>搜索了网页</TraceTitle>
                <TraceDescription>3 个结果</TraceDescription>
              </TraceLine>
            }
          >
            <Trace>
              {["美术馆开放时间", "缆车票价", "老城区步行路线"].map((name) => (
                <TraceLine>
                  <Icon name="file-text" />
                  <TraceTitle>{name}</TraceTitle>
                </TraceLine>
              ))}
            </Trace>
          </TraceCollapsible>
        </Trace>
      </Section>
      <Section title="状态">
        <Trace>
          <TraceLine>
            <Icon name="circle-check" />
            <TraceTitle>读取了 12 个文件</TraceTitle>
          </TraceLine>
          <TraceLine status="running" testID="running">
            <Spinner />
            <TraceTitle>正在运行测试</TraceTitle>
            <TraceDescription>8 秒</TraceDescription>
          </TraceLine>
          <TraceLine status="error">
            <Icon name="circle-alert" />
            <TraceTitle>连接数据库失败</TraceTitle>
          </TraceLine>
          <TraceLine status="pending">
            <Icon name="circle-dashed" />
            <TraceTitle>生成报告</TraceTitle>
          </TraceLine>
        </Trace>
      </Section>
    </View>
  );
}

export const tracePage: GalleryPage = {
  id: "trace",
  title: "执行过程 Trace",
  description: "显示助手做了哪些步骤，能展开看细节。",
  Content: Traces,
};
