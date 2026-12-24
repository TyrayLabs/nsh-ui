import { signal, Text, View } from "nsh";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button } from "nsh-ui";
import { type GalleryPage, Row, Section } from "./section";

const faq: [string, string, string][] = [
  ["ship", "下单后多久发货？", "工作日下午 3 点前下单，当天发货；之后下单，第二天发货。"],
  ["return", "可以退货吗？", "签收后 7 天内，商品没有使用过就可以退货。在订单页申请，快递员会上门取件，运费由我们承担。"],
  ["invoice", "怎么开发票？", "付款后在订单详情里填写抬头，电子发票会在 10 分钟内发到你的邮箱。"],
];

function items(prefix: string, disabled?: string) {
  return faq.map(([value, question, answer]) => (
    <AccordionItem value={value} disabled={value === disabled} testID={`${prefix}-item-${value}`}>
      <AccordionTrigger testID={`${prefix}-${value}`}>{question}</AccordionTrigger>
      <AccordionContent accessibilityLabel={question} testID={`${prefix}-panel-${value}`}>
        {answer}
      </AccordionContent>
    </AccordionItem>
  ));
}

function Accordions() {
  const open = signal<string[]>([]);
  return (
    <View class="gap-8">
      <Section title="一次展开一段">
        <Accordion defaultValue={["ship"]}>{items("single")}</Accordion>
      </Section>
      <Section title="同时展开几段">
        <Accordion multiple defaultValue={["ship", "invoice"]}>
          {items("multiple")}
        </Accordion>
      </Section>
      <Section title="带边框">
        <Accordion defaultValue={["return"]} class="rounded-lg border border-border px-4">
          {items("border")}
        </Accordion>
      </Section>
      <Section title="由应用控制">
        <Row>
          <Button size="sm" variant="outline" testID="open-all" onPress={() => open.set(faq.map(([value]) => value))}>
            全部展开
          </Button>
          <Button size="sm" variant="outline" testID="close-all" onPress={() => open.set([])}>
            全部收起
          </Button>
          <Text class="text-sm text-muted-foreground">{`展开了 ${open().length} 段`}</Text>
        </Row>
        <Accordion multiple value={open()} onChange={(e) => open.set(e.value)}>
          {items("controlled")}
        </Accordion>
      </Section>
      <Section title="禁用">
        <Accordion>{items("disabled", "return")}</Accordion>
      </Section>
    </View>
  );
}

export const accordionPage: GalleryPage = {
  id: "accordion",
  title: "折叠面板 Accordion",
  description: "几段内容叠在一起，按标题展开。",
  Content: Accordions,
};
