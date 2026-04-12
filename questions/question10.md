# 모의 면접 2회차 — 카테고리 1: C# 심화 및 자료구조

---

## Q1. abstract class와 interface의 차이 — 게임에서 각각 어떤 상황에 선택하는지

**면접관**: 게임 코드를 설계할 때 공통 기능을 추상화하는 방법으로 `abstract class`와 `interface` 두 가지가 있습니다. 이 둘의 문법적 차이와 설계적 차이를 설명해 주시고, 지원자분의 뱀서류 게임에서 각각을 사용하기에 적합한 구체적인 상황을 하나씩 예를 들어 주세요. 또한 C# 8.0부터 도입된 인터페이스의 디폴트 구현(Default Interface Method)에 대해 알고 계시다면 함께 말씀해 주세요.

**나**: 문법적으론 abstract class는 추상화 시킬 메서드에 abstract를 앞에 붙여야 하고 interface는 아무런 키워드를 붙이지 않아도 구현부를 작성할 수 없어서 기본적으로 구현해야 할 함수가 된다. C# 버전이 높아지면 인터페이스도 기본 구현이 가능해지긴 하지만 개인적으로 인터페이스에 구현을 직접 넣어두는 건 선호하지 않는다. 설계적으로 볼 때 abstract class는 기반 구조를 작성한다는 느낌이라고 생각한다. 해당 추상 클래스를 상속받는 모든 클래스들이 동일하게 작동하는 기능이 있을 경우 해당 기능을 작성해 둠으로써 코드를 줄일 수 있고 기능의 상세 동작이 달라질 경우 abstract로 메서드를 정의해두어 세부 구현은 자식 클래스에서 정의할 수 있도록 구분하여 설계할 수 있다. interface는 어떤 동작이나 행위에 대한 일반화라고 볼 수 있다. 특정 상황이 발생했을 때 반응이 가능한 interface를 전부 검색하여 동작 자체만을 트리거하기 위해 사용할 수 있다. 실제 케이스를 들어본다면 뱀서류는 다양한 형태의 적이 등장하니 이런 적들을 Monster라는 abstract class를 먼저 생성하여 공통 파라미터, 메서드를 정의해서 코드를 줄일 수 있고 동작이 달라지는 부분만 abstract 메서드를 만들어서 설계할 수 있다. Interface는 플레이어가 쏜 총알을 피격당할 수 있는 케이스를 가정하여 IDamageable이란 interface를 만들고 Hit()라는 메서드를 만들어서 총알이 충돌이 발생했을 때 IDamageable이라는 인터페이스를 구현했는지 확인하여 구현한 쪽이 피격당했을 때의 동작을 알아서 처리할 수 있도록 설계하겠다.

### 피드백

**잘한 점**: abstract class를 "기반 구조", interface를 "행위/동작의 일반화"로 구분한 것이 정확하다. 뱀서류 게임에 맞춘 구체적 예시가 두 개 다 적절하며, `Monster` abstract class로 공통 파라미터/메서드를 정의하고 `IDamageable` 인터페이스로 피격 처리를 분리한 것은 실무에서도 실제로 쓰는 패턴이다. 인터페이스 디폴트 구현에 대해 본인 의견을 밝힌 것도 좋다.

**혼동/아쉬운 점**:
- **가장 중요한 문법적 차이를 빠뜨렸다.** C#은 클래스 다중 상속이 불가능하지만 인터페이스는 여러 개 구현 가능하다. 이것이 둘을 선택할 때 가장 결정적인 제약이고 면접에서 거의 반드시 기대하는 답이다.
- abstract class가 필드(상태)를 가질 수 있다는 점을 언급하지 않았다. interface는 기본적으로 상태를 가질 수 없고, abstract class는 `protected float hp`, `private int level` 같은 필드를 가질 수 있다. "공통 데이터를 공유해야 하면 abstract class, 행위 계약만 필요하면 interface"라는 판단 기준을 정리해두면 좋다.
- 인터페이스 디폴트 구현에 대해 "선호하지 않는다"고만 했는데, 이유를 한 줄 붙이면 더 좋았다. 예를 들어 "인터페이스의 역할은 계약(contract) 정의인데 구현을 넣으면 abstract class와의 경계가 모호해지기 때문"이라고 하면 설계 관점이 더 명확해진다.

**면접관 (모범 답안)**: **문법적 차이:** 첫째, C#은 클래스 단일 상속만 허용하지만, 인터페이스는 여러 개 동시 구현이 가능하다. 이것이 가장 결정적인 차이이다. 둘째, abstract class는 필드, 생성자, 접근 제한자(protected/private)를 가질 수 있지만, 인터페이스는 기본적으로 public 메서드/프로퍼티 시그니처만 정의한다. 셋째, abstract class는 일부 메서드에 구현을 제공하고 일부만 abstract으로 강제할 수 있다. 인터페이스는 C# 8.0부터 디폴트 구현이 가능하지만, 이는 하위 호환성을 위한 기능이지 설계 의도와는 거리가 있다. **설계적 차이:** abstract class는 "is-a" 관계(~이다)를 표현한다. `RobotMonster is a Monster`처럼 공통 상태와 기본 동작을 공유하는 계층 구조에 적합하다. interface는 "can-do" 관계(~할 수 있다)를 표현한다. `IDamageable`(데미지를 받을 수 있다), `IPoolable`(풀링될 수 있다)처럼 능력이나 계약을 정의한다. **게임 예시:** `Monster` abstract class에 `hp`, `moveSpeed` 필드와 `TakeDamage()` 기본 구현을 두고, `abstract void Attack()`만 자식이 구현하게 한다. 동시에 몬스터가 `IDamageable`, `IPoolable`을 구현하면, 투사체는 상대가 몬스터인지 파괴 가능한 오브젝트인지 몰라도 `IDamageable` 인터페이스만으로 데미지를 줄 수 있고, 풀링 시스템은 `IPoolable`만으로 반환 처리를 할 수 있다. 이것이 인터페이스의 핵심 가치인 다형성과 느슨한 결합이다.

---

## Q2. readonly와 const의 차이 — 컴파일 타임 vs 런타임, 그리고 게임 밸런스 데이터에 적합한 선택

**면접관**: 게임 밸런스를 조정할 때 데미지 배율, 최대 레벨 같은 상수값을 코드에 넣는 경우가 많은데요. C#에서 `const`와 `readonly`의 차이를 설명해 주세요. 특히 컴파일 타임과 런타임에서의 동작 차이, 그리고 게임 밸런스 데이터를 관리할 때 어떤 쪽이 적합한지 판단 근거와 함께 말씀해 주세요.

**면접관 (모범 답안)**: **const (컴파일 타임 상수):** `const`는 컴파일 시점에 값이 확정되고 이후 절대 변경할 수 없다. 컴파일러가 `const` 변수를 참조하는 모든 곳에 값 자체를 직접 삽입(인라인)한다. `const int MAX_LEVEL = 50;`이면 코드에서 `MAX_LEVEL`을 쓴 곳이 전부 `50`이라는 숫자로 치환되어 빌드된다. 제약으로 `int`, `float`, `string`, `bool` 같은 기본 타입만 사용 가능하고, `new`를 통한 객체 생성은 불가능하며, 반드시 선언과 동시에 초기화해야 한다. 암묵적으로 `static`이다. **readonly (런타임 상수):** `readonly`는 런타임에 한 번만 값을 할당할 수 있다. 선언 시 또는 생성자에서 값을 설정할 수 있고 이후에는 변경이 불가능하다. 어떤 타입이든 사용 가능하며 `new`로 객체를 생성해 할당할 수도 있다.

```csharp
public class GameConfig
{
    public const int MAX_LEVEL = 50;              // 컴파일 타임에 50으로 확정
    public readonly Color damageColor;             // 런타임에 생성자에서 할당
    public readonly float baseSpeed;

    public GameConfig(float speed)
    {
        damageColor = new Color(1f, 0f, 0f);
        baseSpeed = speed;
    }
}
```

**핵심 차이 정리:**

| | const | readonly |
|---|---|---|
| 값 확정 시점 | 컴파일 타임 | 런타임 (생성자까지) |
| 사용 가능 타입 | 기본 타입, string | 모든 타입 |
| 메모리 | 인라인 치환 (메모리 할당 없음) | 필드로 존재 (메모리 차지) |
| static 여부 | 암묵적 static | instance 또는 static 모두 가능 |
| 외부 DLL 주의점 | 있음 | 없음 |

**const의 숨겨진 위험 — 외부 DLL 문제:** A 라이브러리에서 `const int VERSION = 1`을 정의하고 B 프로젝트가 A를 참조해서 `VERSION`을 사용하면, B의 빌드에 `1`이 직접 박힌다. 나중에 A에서 `VERSION = 2`로 바꾸고 A만 다시 빌드해도 B는 여전히 `1`을 들고 있다. B도 재빌드해야 값이 반영된다. `readonly`는 런타임에 값을 읽으므로 이 문제가 없다.

**게임 밸런스 데이터에 적합한 선택:** `const`도 `readonly`도 밸런스 데이터에는 적합하지 않다. 수학 상수(`const float PI = 3.14159f`), 물리 레이어 번호(`const int ENEMY_LAYER = 9`) 같이 절대 변하지 않는 값은 `const`가 적합하다. 하지만 게임 밸런스 데이터는 기획자가 수시로 조정해야 하므로 코드에 박아두면 값을 바꿀 때마다 재컴파일이 필요하다. 실무에서는 ScriptableObject, JSON, 또는 서버 설정 파일에 밸런스 데이터를 외부화하고 런타임에 로드하는 것이 표준이다.

---

## Q3. HashSet\<T\>의 내부 구조와 성능 특성 — List와의 탐색 성능 비교 및 게임에서의 활용 사례

**면접관**: 이전 면접에서 `Dictionary`의 내부 구조를 다뤘었는데, 이번에는 `HashSet<T>`의 내부 구조와 성능 특성을 설명해 주시고, `List<T>`와 비교했을 때 탐색(Contains) 성능이 어떻게 다른지 말씀해 주세요. 그리고 뱀서류 게임에서 HashSet이 List보다 적합한 구체적인 상황을 예를 들어 주세요.

**면접관 (모범 답안)**: **HashSet\<T\>의 내부 구조:** `HashSet<T>`는 `Dictionary<TKey, TValue>`에서 Value를 뺀 것과 거의 동일한 구조이다. 내부적으로 해시 테이블을 사용하며, 각 요소의 `GetHashCode()`를 계산하여 버킷에 배치한다. 중복을 허용하지 않고 요소의 순서를 보장하지 않는다.

**List\<T\>와의 탐색 성능 비교:**

| 연산 | List\<T\> | HashSet\<T\> |
|---|---|---|
| Contains (탐색) | O(n) — 처음부터 끝까지 순회 | O(1) — 해시 계산 후 즉시 접근 |
| Add (추가) | O(1) 평균 (끝에 추가) | O(1) 평균 |
| Remove (삭제) | O(n) — 요소 찾기 + 시프트 | O(1) — 해시로 즉시 접근 |
| 인덱스 접근 | O(1) — `list[i]` 가능 | 불가능 — 인덱서 없음 |
| 순서 보장 | 보장 | 보장하지 않음 |
| 순회 성능 | 배열 기반이라 캐시 친화적 | 해시 테이블이라 상대적으로 불리 |

**뱀서류 게임에서 HashSet이 적합한 상황:**

**상황 1 — 이미 획득한 버프/아이템 중복 방지:** 레벨업 시 선택할 수 있는 무기/패시브 목록에서 이미 보유한 아이템을 제외할 때 HashSet의 `Contains`가 O(1)이라 효율적이다.

```csharp
private HashSet<string> acquiredItems = new HashSet<string>();

public List<string> GetAvailableChoices(List<string> allItems)
{
    var choices = new List<string>();
    foreach (var item in allItems)
    {
        if (!acquiredItems.Contains(item)) // O(1) 탐색
            choices.Add(item);
    }
    return choices;
}
```

**상황 2 — 이미 피격된 적 중복 데미지 방지:** 관통 투사체나 범위 공격에서 같은 적에게 두 번 데미지를 주지 않아야 할 때.

```csharp
private HashSet<int> alreadyHitEnemies = new HashSet<int>();

void OnTriggerEnter(Collider other)
{
    int id = other.gameObject.GetInstanceID();
    if (alreadyHitEnemies.Contains(id)) return; // O(1) 중복 체크
    alreadyHitEnemies.Add(id);
    ApplyDamage(other);
}
```

**상황 3 — 활성 상태 태그/플래그 관리:** 플레이어에게 현재 적용 중인 상태이상(독, 화상, 감속 등)을 관리할 때 매 프레임 확인이 필요하며 HashSet이 O(1) 탐색으로 적합하다.

**HashSet을 쓰면 안 되는 경우:** 순서가 중요하거나, 인덱스로 접근해야 하거나, 매 프레임 전체 순회가 주 용도라면 `List`가 낫다. 배열 기반인 `List`가 캐시 지역성이 좋아서 순회 성능이 더 높다. "자주 탐색하는가, 자주 순회하는가"가 선택의 핵심 기준이다.

---

## Q4. 제네릭(Generic)의 동작 원리 — 값 타입/참조 타입에 따른 코드 생성 차이와 제약 조건(where T : ...)

**면접관**: C#에서 제네릭(Generic)은 거의 모든 곳에서 쓰이는데요. 제네릭이 내부적으로 어떻게 동작하는지, 특히 `T`가 값 타입(struct)일 때와 참조 타입(class)일 때 코드 생성 방식이 어떻게 다른지 설명해 주세요. 그리고 제약 조건(`where T : ...`)을 왜 거는지, 게임에서 제약 조건이 유용한 구체적인 사례를 하나 들어 주세요.

**면접관 (모범 답안)**: **제네릭의 기본 개념:** 제네릭은 타입을 매개변수화하는 기능이다. 제네릭이 없던 시절에는 `ArrayList`처럼 모든 것을 `object`로 받았는데, 값 타입을 넣을 때마다 Boxing이 발생하고, 꺼낼 때 캐스팅이 필요하며, 타입 안전성도 없었다. 제네릭은 이 세 가지 문제를 모두 해결한다.

**값 타입과 참조 타입에 따른 코드 생성 차이:** C#의 제네릭은 런타임에 JIT(Just-In-Time) 컴파일러가 구체 타입별로 코드를 생성한다. 값 타입(struct, int, float, Vector3 등)의 경우 `List<int>`와 `List<float>`는 JIT가 각각 별도의 네이티브 코드를 생성한다. 값 타입은 크기와 메모리 레이아웃이 타입마다 다르기 때문이다. Boxing 없이 값을 직접 다루므로 GC 부담이 없다. 참조 타입(class, string 등)의 경우 `List<Monster>`와 `List<Weapon>`은 JIT가 하나의 네이티브 코드를 공유한다. 참조 타입은 크기가 모두 동일한 포인터이므로 기계어 수준에서 동일하게 처리할 수 있기 때문이다.

```
List<int>    → JIT가 int 전용 코드 생성 (Boxing 없음)
List<float>  → JIT가 float 전용 코드 생성 (Boxing 없음)
List<Monster>  ┐
List<Weapon>   ┤→ JIT가 참조 타입용 코드 하나를 공유
List<string>   ┘
```

**제약 조건(where T : ...)을 거는 이유:** 제네릭 타입 `T`는 기본적으로 아무 타입이나 될 수 있으므로 `T`에 대해 할 수 있는 일이 `object`의 메서드뿐이다. 제약 조건을 걸면 컴파일러에게 "T는 최소한 이런 능력이 있다"고 보장하여 해당 능력을 코드에서 사용할 수 있게 된다.

주요 제약 조건:

| 제약 | 의미 |
|---|---|
| `where T : class` | T는 참조 타입이어야 함 |
| `where T : struct` | T는 값 타입이어야 함 |
| `where T : new()` | T는 매개변수 없는 생성자가 있어야 함 |
| `where T : MonoBehaviour` | T는 MonoBehaviour이거나 그 자식이어야 함 |
| `where T : IInterface` | T는 특정 인터페이스를 구현해야 함 |

**게임에서 제약 조건이 유용한 구체적 사례 — 제네릭 오브젝트 풀:** 뱀서류 게임에서 투사체, 몬스터, 이펙트 등 다양한 오브젝트를 풀링해야 한다. 타입마다 별도의 풀을 만들면 코드가 중복되므로 제네릭 풀을 만들되 풀링 대상은 반드시 MonoBehaviour여야 하고 초기화/리셋이 가능해야 한다는 제약을 건다.

```csharp
public interface IPoolable
{
    void OnSpawn();
    void OnDespawn();
}

public class ObjectPool<T> where T : MonoBehaviour, IPoolable
{
    private Queue<T> pool = new Queue<T>();
    private T prefab;

    public ObjectPool(T prefab, int initialSize)
    {
        this.prefab = prefab;
        for (int i = 0; i < initialSize; i++)
        {
            var obj = Object.Instantiate(prefab);
            obj.gameObject.SetActive(false);
            pool.Enqueue(obj);
        }
    }

    public T Get(Vector3 position)
    {
        T obj = pool.Count > 0 ? pool.Dequeue() : Object.Instantiate(prefab);
        obj.transform.position = position;
        obj.gameObject.SetActive(true);
        obj.OnSpawn();
        return obj;
    }

    public void Return(T obj)
    {
        obj.OnDespawn();
        obj.gameObject.SetActive(false);
        pool.Enqueue(obj);
    }
}
```

`where T : MonoBehaviour`가 있으므로 `T`에 대해 `.gameObject`, `.transform` 등에 접근할 수 있고, `where T : IPoolable`이 있으므로 `OnSpawn()`, `OnDespawn()`을 호출할 수 있다. 이 풀 하나로 `ObjectPool<Bullet>`, `ObjectPool<RobotMonster>`, `ObjectPool<DamageText>` 등 모든 풀링 대상을 커버할 수 있으며, `IPoolable`을 구현하지 않은 타입을 넣으면 컴파일 시점에 에러가 나므로 타입 안전성도 보장된다.
