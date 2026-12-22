import { useReducer } from "react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

// 판별 유니온: status가 같으면 가질 수 있는 필드가 정해져 있어 불가능한 조합이 타입에서 사라진다
export type CheckoutState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; receipt: string };

export interface CartState {
  items: CartItem[];
  checkout: CheckoutState;
}

type ItemAction =
  | { type: "add"; item: Omit<CartItem, "quantity"> }
  | { type: "remove"; id: string }
  | { type: "setQuantity"; id: string; quantity: number };

export type CheckoutAction =
  | { type: "checkout/start" }
  | { type: "checkout/success"; receipt: string }
  | { type: "checkout/fail"; error: string }
  | { type: "checkout/reset" };

export type CartAction = ItemAction | CheckoutAction;

/** 결제 상태 변경: 어떤 상태에서 어떤 상태로 갈 수 있는지를 한곳에 모았다 */
export function checkoutReducer(state: CheckoutState, action: CheckoutAction): CheckoutState {
  switch (action.type) {
    case "checkout/start":
      // 재시도(error → loading)에서도 error 필드가 따라오지 않는다
      return state.status === "idle" || state.status === "error" ? { status: "loading" } : state;
    case "checkout/success":
      return { status: "success", receipt: action.receipt };
    case "checkout/fail":
      return { status: "error", error: action.error };
    case "checkout/reset":
      return { status: "idle" };
  }
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "add": {
      const exists = state.items.some((item) => item.id === action.item.id);
      return {
        ...state,
        items: exists
          ? state.items.map((item) =>
              item.id === action.item.id ? { ...item, quantity: item.quantity + 1 } : item,
            )
          : [...state.items, { ...action.item, quantity: 1 }],
      };
    }
    case "remove":
      return { ...state, items: state.items.filter((item) => item.id !== action.id) };
    case "setQuantity":
      return {
        ...state,
        items:
          action.quantity <= 0
            ? state.items.filter((item) => item.id !== action.id)
            : state.items.map((item) =>
                item.id === action.id ? { ...item, quantity: action.quantity } : item,
              ),
      };
    default:
      return { ...state, checkout: checkoutReducer(state.checkout, action) };
  }
}

export type CartReducer = (state: CartState, action: CartAction) => CartState;

const INITIAL_CART: CartState = {
  items: [{ id: "coffee", name: "원두 1kg", price: 12000, quantity: 1 }],
  checkout: { status: "idle" },
};

export function getTotal(state: CartState) {
  return state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

/** State Reducer: 사용자가 reducer를 넘기면 기본 상태 변경 대신(또는 위에 덧붙여) 쓴다 */
export function useCart({ reducer = cartReducer }: { reducer?: CartReducer } = {}) {
  const [state, dispatch] = useReducer(reducer, INITIAL_CART);
  return {
    state,
    dispatch,
    setQuantity: (id: string, quantity: number) => dispatch({ type: "setQuantity", id, quantity }),
  };
}
