# 모의 면접 — 카테고리 4: 디버깅 및 트러블슈팅

---

## Q1. 메모리 릭이 의심될 때 Memory Profiler를 활용한 추적 순서와 체크리스트

**면접관**: 지원자분 게임을 한 시간 정도 플레이하다 보니 메모리 사용량이 계속 우상향으로 증가하는 걸 발견했습니다. 처음엔 300MB였는데 한 시간 후엔 800MB까지 올라갔고, 결국 모바일 기기에서 앱이 강제 종료됐어요. 전형적인 메모리 릭 상황입니다. 이 상황에서 Unity Memory Profiler를 활용해 원인을 추적하는 순서와 체크리스트를 말씀해 주세요.

**면접관 (모범 답안)**: **1단계 — 릭 여부 확인 (Profiler Window):** 먼저 Unity의 일반 Profiler(`Window → Analysis → Profiler`)의 Memory 모듈에서 Total Reserved Memory와 Mono Heap의 변화를 관찰한다. Mono Heap은 한 번 늘어나면 GC를 해도 OS에 반환되지 않고 최고점을 유지하는 특성이 있으므로, Used Heap(실제 사용량)이 시간에 따라 계속 증가하는지를 봐야 한다. 이게 우상향이면 관리 힙 릭이고, Native Memory가 우상향이면 텍스처/메시 같은 네이티브 리소스 릭이다. **2단계 — Memory Profiler 패키지로 스냅샷 비교:** Package Manager에서 Memory Profiler 패키지를 설치한다. 실무 핵심은 스냅샷 2개를 찍고 Diff 하는 것이다. 첫 번째 스냅샷은 게임 시작 직후 스테이지 진입 전, 두 번째 스냅샷은 동일한 지점에 다시 돌아온 후(예: 스테이지 → 로비 → 스테이지 → 로비)에 찍는다. 두 스냅샷을 비교하면 "같은 상태인데 메모리가 더 늘어난" 오브젝트들이 보이고, 이게 해제되지 않고 남은 릭의 정체이다. **3단계 — 의심 카테고리별 체크리스트:** Memory Profiler의 Tree Map이나 Table View에서 타입별로 정렬하여 확인한다. 첫째, Texture2D가 비정상적으로 많이 남아있다면 Sprite Atlas나 Addressables에서 로드한 텍스처를 Release하지 않은 경우이다. 둘째, Mesh가 누적된다면 런타임에 생성한 Mesh를 `Destroy(mesh)`로 해제하지 않은 경우이다. 셋째, GameObject/MonoBehaviour가 누적된다면 풀링 시스템에서 반환을 빠뜨렸거나 `DontDestroyOnLoad` 오브젝트가 씬 전환마다 중복 생성되는 경우이다. 넷째, Delegate/Action이 누적된다면 이벤트 구독 해제 실패이다. `OnEnable`에서 `+=` 했는데 `OnDisable`에서 `-=`를 빠뜨린 경우가 가장 흔하다. 다섯째, string이 비정상적으로 많다면 로그 문자열이나 UI 텍스트가 캐싱 없이 계속 생성되는 경우이다. **4단계 — 참조 경로(Reference Path) 추적:** Memory Profiler에서 의심되는 오브젝트를 클릭하면 어떤 객체가 이 오브젝트를 참조하고 있는지 역추적할 수 있다. 이것이 핵심 기능이다. 예를 들어 해제됐어야 할 Enemy 프리팹이 남아있는데 참조 경로를 따라가보니 정적 `EventBus` 클래스의 Action 델리게이트가 여전히 참조하고 있다면 원인이 명확해진다. **5단계 — 재현 시나리오 단순화:** 릭이 확인되면 최소 재현 시나리오로 단순화한다. "스테이지 진입 → 즉시 퇴장"만 반복해도 릭이 발생하는지, 아니면 "몬스터 처치 후 퇴장"에서만 발생하는지를 가려내면 범위가 좁혀진다. **실무 체크리스트 요약:** Addressables로 로드한 핸들을 Release 했는가? 이벤트 구독(`+=`)과 해제(`-=`)가 짝을 이루는가? 정적 컬렉션에 GameObject 참조를 계속 Add만 하고 있지 않은가? `DontDestroyOnLoad` 오브젝트가 중복 생성되지 않는가? 런타임 생성 리소스(Mesh, Texture2D, Material)를 명시적으로 Destroy 하는가? 풀링된 오브젝트가 반드시 풀로 반환되는가? 핵심은 "무엇이 남아 있는가"가 아니라 "누가 그걸 붙잡고 있는가"를 찾는 것이다.

---

## Q2. 코루틴이 중간에 멈추거나 중복 실행되는 버그의 흔한 원인과 디버깅 접근법

**면접관**: 지원자분 게임에서 "플레이어가 피격 시 0.5초 동안 깜빡이며 무적" 기능을 구현했는데, "몬스터에게 빠르게 연속으로 맞으면 가끔 무적 상태가 영원히 안 풀리고 계속 깜빡인다. 또는 반대로 무적이 풀려야 할 시점에 이미 풀려서 한 대 맞았는데 또 맞는 경우도 있다"는 문제가 보고됐습니다. 이런 코루틴 관련 버그의 흔한 원인을 최대한 많이 나열해 주시고, 디버깅 접근법과 해결책도 함께 말씀해 주세요.

**면접관 (모범 답안)**: 두 증상은 같은 뿌리에서 나온 다른 증상이며 바로 코루틴의 중복 실행 문제이다.

**원인 1 — 코루틴 핸들을 저장하지 않고 StartCoroutine:**

```csharp
void OnHit()
{
    StartCoroutine(InvincibleRoutine()); // 핸들 저장 안 함
}
```

맞을 때마다 새로운 코루틴 인스턴스를 시작한다. 빠르게 3번 맞으면 무적 코루틴이 3개 동시에 돌아가고, 먼저 시작된 코루틴이 `isInvincible = false`로 끄는 순간 아직 시간이 남은 다른 코루틴이 있는데도 무적이 풀려버린다. "풀려야 할 시점 전에 풀리는" 증상이다.

**원인 2 — 상태 변수와 코루틴이 분리된 채 독립적으로 동작:** 무적 상태를 `bool isInvincible`로 관리하면서 여러 코루틴이 각자 이 변수를 건드리면, 마지막으로 끝난 코루틴의 값이 최종 상태가 된다. 시작한 순서와 끝나는 순서가 엉켜서 예측 불가능한 상태가 된다.

**원인 3 — OnDisable에서 StopCoroutine 누락:** 플레이어가 비활성화되면 코루틴은 자동으로 멈추지만 재활성화되어도 이전 상태가 잔존하는 경우가 있다. `isInvincible = true`인 상태에서 OnDisable되고, OnEnable 시 초기화를 안 하면 부활 후 무적 상태로 시작된다.

**원인 4 — 코루틴 내부에서 yield 후 GameObject가 이미 파괴됨:** `yield return new WaitForSeconds(0.5f)` 대기 중에 GameObject가 파괴되면 이후 코드가 실행되지 않는다. `isInvincible = false`를 코루틴 끝부분에 두었다면 해제 코드가 영원히 실행되지 않는다. 오브젝트 풀링 시 특히 문제가 된다.

**원인 5 — WaitForSeconds는 Time.timeScale의 영향을 받음:** `Time.timeScale = 0`(일시정지) 상태에서는 `WaitForSeconds`가 멈춘다. `WaitForSecondsRealtime`을 써야 하는 경우도 있다.

**디버깅 접근법:** `Debug.Log`에 코루틴 시작/종료 타임스탬프와 인스턴스 ID를 찍는다.

```csharp
IEnumerator InvincibleRoutine()
{
    int id = Random.Range(0, 10000);
    Debug.Log($"[{Time.time:F2}] Invincible START id={id}");
    isInvincible = true;
    yield return new WaitForSeconds(0.5f);
    isInvincible = false;
    Debug.Log($"[{Time.time:F2}] Invincible END id={id}");
}
```

로그를 보면 "START가 3번 찍히고 END가 3번 찍히는데 END 시점에 이미 다음 START가 실행 중"인 패턴이 보이면 중복 실행이 즉시 확인된다.

**해결책 — 권장되는 패턴 3가지:**

**방법 1: 코루틴 핸들을 저장하고 재시작 전에 Stop**

```csharp
private Coroutine invincibleCoroutine;

void OnHit()
{
    if (invincibleCoroutine != null)
        StopCoroutine(invincibleCoroutine);
    invincibleCoroutine = StartCoroutine(InvincibleRoutine());
}
```

**방법 2: 이미 무적이면 아예 새 코루틴을 시작하지 않음**

```csharp
void OnHit()
{
    if (isInvincible) return;
    StartCoroutine(InvincibleRoutine());
}
```

뱀서류 게임에서 가장 일반적인 패턴이다. 무적 중엔 피격 자체가 무효화되므로 중복 코루틴이 생길 여지가 없다.

**방법 3: 코루틴 없이 Update 타이머로 관리**

```csharp
private float invincibleTimer;

void Update()
{
    if (invincibleTimer > 0f)
    {
        invincibleTimer -= Time.deltaTime;
        if (invincibleTimer <= 0f)
            isInvincible = false;
    }
}

void OnHit()
{
    if (isInvincible) return;
    isInvincible = true;
    invincibleTimer = 0.5f;
}
```

가장 버그가 적은 방식이다. 타이머 변수가 하나뿐이라 중복 실행 문제 자체가 원천 차단된다. **핵심 교훈:** 코루틴 버그의 대부분은 "하나만 돌아야 하는데 여러 개가 돌거나, 돌아야 하는데 멈추거나"이다. 단순 상태 플래그 + 타이머로 해결 가능한 경우는 굳이 코루틴을 쓰지 않는 것이 안전하다.

---

## Q3. 씬 전환 시 오브젝트가 사라지거나 중복 생성되는 문제의 원인과 해결 패턴

**면접관**: 로비 씬 → 스테이지 씬 → 결과 씬 → 로비 씬으로 전환되는 흐름이 있다고 가정할게요. "로비 → 스테이지 → 로비로 돌아오면 가끔 BGM이 두 개 겹쳐서 재생된다", "몇 번 씬을 왕복하면 플레이어 오브젝트가 여러 개 존재한다", "스테이지에서 스폰된 몬스터가 결과 씬에서도 보인다"는 버그가 발견됐습니다. 씬 전환 시 오브젝트가 사라지거나 중복 생성되는 문제의 흔한 원인과 해결 패턴을 말씀해 주세요.

**면접관 (모범 답안)**: 세 가지 증상은 모두 Unity의 씬 생명주기와 `DontDestroyOnLoad(DDOL)`에 대한 이해 부족에서 발생하는 전형적인 문제이다.

**증상 1: BGM이 두 개 겹쳐 재생됨**

**원인:** `BGMManager`가 DontDestroyOnLoad로 설정되어 있는데 싱글톤 보호 로직이 없는 경우이다. 로비 씬에 `BGMManager` 프리팹이 배치되어 있으면 로비로 돌아올 때마다 새 `BGMManager`가 생성된다. 기존 것은 DDOL로 살아있고 새 것까지 추가되니 두 개가 동시에 BGM을 재생한다.

**해결 패턴 — 싱글톤 중복 방지:**

```csharp
public class BGMManager : MonoBehaviour
{
    public static BGMManager Instance { get; private set; }

    void Awake()
    {
        if (Instance != null && Instance != this)
        {
            Destroy(gameObject);
            return;
        }
        Instance = this;
        DontDestroyOnLoad(gameObject);
    }
}
```

**근본적 대안:** 더 깔끔한 방법은 DDOL 오브젝트를 씬에 배치하지 않는 것이다. 로비 씬에 `BGMManager` 프리팹을 두지 말고, 별도의 Bootstrap 씬이나 `[RuntimeInitializeOnLoadMethod]`로 앱 시작 시 한 번만 생성하면 중복 생성 가능성 자체가 사라진다.

```csharp
public class GameBootstrap
{
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
    static void Init()
    {
        var bgm = new GameObject("BGMManager");
        bgm.AddComponent<BGMManager>();
        Object.DontDestroyOnLoad(bgm);
    }
}
```

**증상 2: 플레이어 오브젝트가 여러 개 존재함**

**원인:** 증상 1과 같은 뿌리이다. 플레이어가 DDOL로 설정되어 있는데 스테이지 씬에도 플레이어 프리팹이 배치되어 있으면 씬 전환 시 새 플레이어가 생긴다.

**해결 패턴:** 첫째, 싱글톤 보호 로직 적용. 둘째, 플레이어를 DDOL로 유지할지 씬마다 새로 생성할지 설계 결정이 필요하다. 실무에서는 인스턴스와 데이터를 분리하는 방식이 더 깔끔하다. 플레이어 인스턴스는 씬마다 새로 생성하되, HP나 레벨 같은 데이터는 별도의 DDOL `PlayerData` ScriptableObject 또는 매니저에 저장해 유지한다.

**증상 3: 스테이지 몬스터가 결과 씬에서도 보임**

**원인:** 몬스터 오브젝트가 실수로 DDOL로 설정되었거나, DDOL인 몬스터 매니저의 자식 오브젝트로 몬스터가 붙어있는 경우이다. 부모가 DDOL이면 자식도 함께 DDOL로 취급된다.

**흔한 실수 예:**

```csharp
public class MonsterManager : MonoBehaviour
{
    void Awake()
    {
        DontDestroyOnLoad(gameObject);
    }

    public void SpawnMonster(Vector3 pos)
    {
        // transform을 부모로 지정 → 자식이라 함께 DDOL 됨
        var monster = Instantiate(monsterPrefab, pos, Quaternion.identity, transform);
    }
}
```

**해결 패턴:** 첫째, 몬스터를 매니저의 자식으로 만들지 않기.

```csharp
var monster = Instantiate(monsterPrefab, pos, Quaternion.identity);
// 부모 지정 안 함 → 현재 활성 씬의 루트에 생성됨
```

둘째, 매니저가 DDOL이어야 하고 시각적 계층 구조도 필요하다면 빈 부모 오브젝트를 씬에 두고 그걸 부모로 지정한다.

```csharp
public Transform monsterRoot; // Inspector에서 씬 오브젝트 할당
Instantiate(monsterPrefab, pos, Quaternion.identity, monsterRoot);
```

셋째, 씬 전환 시 명시적으로 정리하는 패턴을 매니저에 넣는다.

```csharp
void OnEnable() { SceneManager.sceneUnloaded += OnSceneUnloaded; }
void OnDisable() { SceneManager.sceneUnloaded -= OnSceneUnloaded; }

void OnSceneUnloaded(Scene scene)
{
    foreach (var monster in activeMonsters)
        Destroy(monster);
    activeMonsters.Clear();
}
```

**종합 체크리스트:**
- DDOL 오브젝트에는 반드시 싱글톤 중복 방지 로직을 넣는다.
- DDOL 오브젝트는 씬에 배치하지 말고 Bootstrap 단계에서 생성한다.
- 씬마다 생성되는 오브젝트를 DDOL 매니저의 자식으로 두지 않는다.
- 오브젝트 인스턴스와 데이터를 분리한다. 데이터는 DDOL에, 인스턴스는 씬 소속으로.
- 씬 전환 이벤트(`sceneUnloaded`, `sceneLoaded`)를 활용해 명시적으로 정리한다.

**근본 원인 정리:** 세 증상 모두 "누가 DDOL이고 누가 씬 소속인지"에 대한 경계가 모호해서 발생한다. 설계 단계에서 "어떤 오브젝트가 앱 생명주기를 따라갈지"와 "어떤 오브젝트가 씬 생명주기를 따라갈지"를 명확히 구분하면 대부분의 씬 전환 버그가 사전에 차단된다.

---

## Q4. 빌드에서만 발생하는 타이밍 버그(Race Condition) — 에디터와 빌드 환경의 실행 순서 차이 원인과 대응

**면접관**: 안드로이드 빌드를 냈는데 에디터에서는 완벽하게 동작하던 기능이 실제 기기에서만 가끔 이상하게 동작합니다. "게임 시작 시 UI가 가끔 뜨지 않거나, 플레이어 데이터가 로드되지 않은 상태로 게임이 시작된다. 에디터에서는 100% 재현이 안 된다. 디바이스에서만 10번에 1~2번 꼴로 발생한다." 전형적인 Race Condition 버그입니다. 에디터와 빌드 환경의 실행 순서가 왜 다른지, 이런 버그의 원인이 될 수 있는 패턴들, 그리고 어떻게 대응해야 하는지 말씀해 주세요.

**면접관 (모범 답안)**: **에디터와 빌드 환경의 실행 순서가 다른 이유:** 첫째, 에디터는 강력한 PC에서 돌아가므로 초기화가 거의 즉시 끝난다. 에디터에서 `Awake` → `Start` → 첫 `Update`까지의 간격이 매우 짧아서 순서에 의존하는 코드도 우연히 동작한다. 반면 모바일 기기는 CPU가 느리고 에셋 로딩/디코딩에 시간이 더 걸리므로 프레임 간격이 벌어지고, 그 틈에서 순서 의존 버그가 드러난다. 둘째, 에디터의 에셋 로딩은 즉시(동기)이지만 빌드에서는 실제 디스크/네트워크 I/O가 발생한다. 셋째, 스레드 타이밍이 기기마다 다르다. 넷째, 파일 시스템 차이도 있다. 에디터의 `Application.persistentDataPath`는 즉시 쓰기가 되지만 모바일에서는 쓰기가 비동기로 처리되거나 권한 문제로 지연될 수 있다.

**원인이 될 수 있는 패턴들:**

**패턴 1 — 다른 MonoBehaviour의 Start에 의존하는 Start:**

```csharp
public class UIManager : MonoBehaviour
{
    void Start()
    {
        var player = PlayerManager.Instance.CurrentPlayer; // null일 수 있음
        hpBar.Bind(player);
    }
}
```

Unity는 Start 호출 순서를 보장하지 않는다. 에디터에서는 운 좋게 PlayerManager가 먼저 실행될 수 있지만 빌드에서는 순서가 뒤바뀔 수 있다.

**패턴 2 — 비동기 초기화 결과를 기다리지 않고 사용:**

```csharp
void Start()
{
    Addressables.LoadAssetAsync<PlayerData>("PlayerData").Completed += OnLoaded;
    InitializeUI(); // PlayerData가 아직 로드 안 됐는데 UI 초기화
}
```

에디터에서는 로컬 파일이라 거의 즉시 완료되어 `OnLoaded`가 먼저 실행될 수 있지만, 모바일에서는 `InitializeUI`가 먼저 실행되고 그 안에서 null 참조 예외가 난다.

**패턴 3 — Awake와 Start의 혼동:** 싱글톤 등록은 `Awake`에서, 다른 싱글톤 참조는 `Start`에서 해야 한다. `Awake`에서 다른 싱글톤을 참조하면 그 싱글톤이 아직 Awake를 돌지 않았을 수 있다.

**패턴 4 — 파일 I/O가 완료되기 전에 읽기 시도:** `PlayerPrefs.Save`를 호출하지 않거나, JSON 세이브 파일을 쓰자마자 다른 시스템이 읽으려 시도하는 경우. 에디터에서는 파일 시스템 캐시가 빨라 문제가 없지만 모바일에서는 flush 지연으로 빈 파일을 읽게 될 수 있다.

**패턴 5 — 씬 로드 타이밍과 OnEnable/Start 순서:** `SceneManager.LoadScene` 직후에 새 씬의 오브젝트를 참조하려 하면 씬이 아직 완전히 로드되지 않은 상태일 수 있다. 특히 `LoadSceneAsync`를 썼다면 Completed 콜백을 기다리지 않고 접근하면 실패한다.

**대응 방법 — 근본적 해결 5가지:**

**방법 1: 명시적 초기화 순서 제어 (Script Execution Order):** `Edit → Project Settings → Script Execution Order`에서 매니저 클래스들의 실행 순서를 명시적으로 지정할 수 있다. `PlayerManager`를 `-100`, `UIManager`를 `0`으로 지정하면 PlayerManager가 먼저 Awake/Start를 실행한다. 단, 이 방법은 임시방편이다.

**방법 2: 초기화 단계를 명시적으로 분리 (Bootstrap 패턴):**

```csharp
public class GameBootstrap : MonoBehaviour
{
    async void Start()
    {
        await PlayerManager.Instance.InitializeAsync();
        await SaveSystem.Instance.LoadAsync();
        await UIManager.Instance.InitializeAsync();
        GameManager.Instance.StartGame();
    }
}
```

순서가 코드에 명시적으로 드러나므로 디버깅이 쉽고, 비동기 초기화를 `await`로 기다릴 수 있다. UniTask를 쓰면 더 깔끔하다.

**방법 3: 이벤트 기반 초기화 (Event-Driven):** 각 시스템이 "나 준비됐어"라는 이벤트를 발동하고, 의존하는 시스템이 구독하여 대기한다.

```csharp
public static event Action OnPlayerDataLoaded;

void Start()
{
    if (PlayerManager.Instance.IsLoaded)
        InitializeUI();
    else
        PlayerManager.OnPlayerDataLoaded += InitializeUI;
}
```

**방법 4: 상태 확인 후 안전하게 접근:**

```csharp
IEnumerator WaitAndInitialize()
{
    yield return new WaitUntil(() => PlayerManager.Instance != null
                                  && PlayerManager.Instance.IsLoaded);
    InitializeUI();
}
```

**방법 5: ScriptableObject 기반 데이터 중심 설계:** 매니저 싱글톤에 의존하는 대신 ScriptableObject에 데이터를 저장하면 씬 로드 순서나 매니저 초기화 순서와 무관하게 데이터에 접근할 수 있다. 에셋은 항상 메모리에 준비되어 있기 때문이다. 현대 Unity 아키텍처에서 권장되는 패턴이다.

**디버깅 접근법:** 첫째, 실기기 로그를 확보한다. Android라면 `adb logcat -s Unity`로 실기기 로그를 PC에서 볼 수 있다. 둘째, Development Build + Script Debugging을 켜서 빌드하면 Profiler와 디버거를 실기기에 연결할 수 있다. 셋째, 에디터에서 인위적으로 느리게 만들어 재현을 시도한다. `Awake`나 `Start`에 `Thread.Sleep(100)`이나 `yield return new WaitForSeconds(0.5f)`를 의도적으로 넣어 순서를 뒤흔들어 보면 숨어있던 race condition이 드러난다. 넷째, Script Execution Order를 일부러 뒤바꿔서 에디터에서 재현을 시도한다. 다섯째, 로그에 타임스탬프와 프레임 번호를 찍어 순서를 추적한다.

**핵심 교훈:** Race condition 버그의 근본 원인은 "우연히 동작하던 코드가 환경이 바뀌자 운이 바뀐 것"이다. 에디터에서 되는데 빌드에서 안 된다는 것은 버그가 없는 것이 아니라 에디터에서 드러나지 않을 뿐이다. 그래서 초기화 순서에 의존하지 않는 코드 구조를 처음부터 설계하는 것이 가장 중요하다. "Start가 호출될 때 다른 것도 준비돼 있겠지"라는 가정은 버려야 한다.
