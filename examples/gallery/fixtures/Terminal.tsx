// 给 terminal.test.tsx 量上下留白用：点一下就输出 40 行，不用打字。
import { mount, Text, View } from "nsh";
import { applyTheme, Terminal, type TerminalRef } from "tyray-nsh-ui";

let term: TerminalRef | undefined;
const lines = Array.from({ length: 40 }, (_, i) => `L${i + 1}`);

applyTheme();
mount(() => (
  <View class="p-4">
    <Text testID="print" onPress={() => term?.write(lines.join("\r\n"))}>
      输出
    </Text>
    <Terminal ref={(node) => (term = node)} testID="terminal" name="web-01" class="h-112" />
  </View>
));
