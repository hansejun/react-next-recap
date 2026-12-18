import { spec } from "@a2ui/web_core/catalog";
import {
  ButtonApi,
  CardApi,
  CheckBoxApi,
  ChoicePickerApi,
  ColumnApi,
  DividerApi,
  ListApi,
  RowApi,
  SliderApi,
  TabsApi,
  TextApi,
  TextFieldApi,
  WeightSchema,
  basicCatalog,
} from "@a2ui/web_core/catalogs/basic/v1";
import { DynamicStringListSchema, DynamicStringSchema } from "@a2ui/web_core/v1_0";
// @a2ui/*가 쓰는 zod 3. claude-agent-sdk가 쓰는 zod 4와 섞이지 않도록 별칭(zod3)으로 받는다
import { z } from "zod3";

// 서버(모델에게 알려 주고 검증)와 화면(렌더링)이 같은 카탈로그를 써야 서로 어긋나지 않는다.
// 이 파일은 컴포넌트의 "스키마"(이름과 속성)만 정한다. 화면에 그리는 구현은 a2ui-components.tsx에 있다.

/** 코드를 보여 주는 블록. 문제의 코드 빈칸 채우기, 실행 결과 예측에 쓴다 */
export const CodeBlockApi = {
  name: "CodeBlock",
  schema: spec(
    z
      .object({
        code: DynamicStringSchema.describe("REF:#/$defs/DynamicString|The source code to show. Shown as plain text."),
        language: z.string().describe("The language name shown above the code, e.g. 'tsx'.").optional(),
        weight: WeightSchema.optional(),
      })
      .strict(),
    { mixins: [] },
  ),
};

/** 순서 맞추기. 독자가 위·아래 버튼으로 항목을 옮기면 value가 바뀐다 */
export const OrderListApi = {
  name: "OrderList",
  schema: spec(
    z
      .object({
        label: DynamicStringSchema.describe("REF:#/$defs/DynamicString|A short instruction. Put the question itself in a Text above.").optional(),
        items: z
          .array(
            z
              .object({
                label: DynamicStringSchema.describe("REF:#/$defs/DynamicString|The text of the item."),
                value: z.string().describe("The stable value of the item."),
              })
              .strict(),
          )
          .min(2)
          .describe("The items to put in order."),
        value: DynamicStringListSchema.describe(
          "REF:#/$defs/DynamicStringList|The current order, as the item values. Bind it to a string array in the data model and initialize it with the item values in a shuffled order that is NOT the correct order.",
        ),
        weight: WeightSchema.optional(),
      })
      .strict(),
    { mixins: [] },
  ),
};

// 기본 카탈로그에서 아래 항목만 남기고 프로젝트 전용 컴포넌트를 더한 것이다.
//   - 뺀 컴포넌트: Image, Video, AudioPlayer(외부 주소를 요청한다), DateTimeInput, Icon, Modal(프롬프트를 줄인다)
//   - 뺀 함수: openUrl(밖으로 나가는 링크), formatCurrency, formatDate
// 화면 쪽에서도 같은 범위만 그리므로, 서버 검증을 거치지 않은 메시지가 와도 빠진 컴포넌트는 그려지지 않는다.
export const BASIC_API = {
  Text: TextApi,
  Row: RowApi,
  Column: ColumnApi,
  List: ListApi,
  Card: CardApi,
  Tabs: TabsApi,
  Divider: DividerApi,
  Button: ButtonApi,
  TextField: TextFieldApi,
  CheckBox: CheckBoxApi,
  ChoicePicker: ChoicePickerApi,
  Slider: SliderApi,
};

export const chatCatalog = basicCatalog.derive({
  catalogId: "https://react-next-recap.local/a2ui/chat-catalog/v2",
  components: [...(Object.keys(BASIC_API) as (keyof typeof BASIC_API)[]), CodeBlockApi, OrderListApi],
  functions: [
    "required",
    "regex",
    "length",
    "numeric",
    "email",
    "formatString",
    "formatNumber",
    "pluralize",
    "and",
    "or",
    "not",
  ],
});
