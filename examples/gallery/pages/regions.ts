import type { CascaderItem } from "tyray-nsh-ui";

const leaf = (title: string, keyword?: string): CascaderItem => ({ value: title, title, keywords: keyword ? [keyword] : undefined });

/** 示例用的省、市、区。 */
export const regions: CascaderItem[] = [
  {
    value: "浙江",
    title: "浙江",
    keywords: ["zhejiang"],
    children: [
      { value: "杭州", title: "杭州", keywords: ["hangzhou"], children: [leaf("西湖区", "xihu"), leaf("上城区", "shangcheng"), leaf("滨江区", "binjiang"), leaf("余杭区", "yuhang")] },
      { value: "宁波", title: "宁波", keywords: ["ningbo"], children: [leaf("海曙区", "haishu"), leaf("鄞州区", "yinzhou")] },
      { value: "温州", title: "温州", keywords: ["wenzhou"], children: [leaf("鹿城区", "lucheng"), leaf("瓯海区", "ouhai")] },
    ],
  },
  {
    value: "江苏",
    title: "江苏",
    keywords: ["jiangsu"],
    children: [
      { value: "南京", title: "南京", keywords: ["nanjing"], children: [leaf("玄武区", "xuanwu"), leaf("秦淮区", "qinhuai")] },
      { value: "苏州", title: "苏州", keywords: ["suzhou"], children: [leaf("姑苏区", "gusu"), leaf("吴中区", "wuzhong")] },
    ],
  },
  {
    value: "广东",
    title: "广东",
    keywords: ["guangdong"],
    children: [
      { value: "广州", title: "广州", keywords: ["guangzhou"], children: [leaf("天河区", "tianhe"), leaf("越秀区", "yuexiu")] },
      { value: "深圳", title: "深圳", keywords: ["shenzhen"], children: [leaf("南山区", "nanshan"), leaf("福田区", "futian")] },
    ],
  },
  { value: "海外", title: "海外（暂不配送）", disabled: true, children: [leaf("新加坡")] },
];
