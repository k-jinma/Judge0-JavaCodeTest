const axios = require('axios');

// Judge0 APIのエンドポイント（wait=trueで結果を待つ）
const JUDGE0_API_URL = 'https://ce.judge0.com/submissions/?base64_encoded=false&wait=true';

// 実行するJavaコード（MainクラスとGreeterクラスを含む）
const javaCode = `import java.util.Scanner;

// エントリーポイント (public)
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (scanner.hasNext()) {
            String name = scanner.next();
            
            // 別クラスのインスタンス生成
            Greeter greeter = new Greeter();
            String message = greeter.sayHello(name);
            
            System.out.println(message);
        }
    }
}

// 依存クラス (publicをつけないこと)
class Greeter {
    public String sayHello(String name) {
        return "Hello, " + name + " from Greeter Class!";
    }
}`;

// Judge0 APIに送信するデータ
const requestData = {
    source_code: javaCode,
    language_id: 62, // Java OpenJDK 13.0.1
    stdin: 'World'   // 標準入力に渡すデータ
};

// Judge0 APIにリクエストを送信
console.log('Judge0 APIにリクエストを送信しています...');
console.log('送信するコード:');
console.log('---');
console.log(javaCode);
console.log('---');
console.log('標準入力:', requestData.stdin);
console.log('');

axios.post(JUDGE0_API_URL, requestData)
    .then(response => {
        const { stdout, stderr, status, compile_output, message: apiMessage } = response.data;
        
        console.log('=== 実行結果 ===');
        console.log('ステータスID:', status.id);
        console.log('ステータス説明:', status.description);
        
        if (status.id === 3) { // ステータスIDが3は成功を示す
            console.log('');
            console.log('✓ 実行成功');
            console.log('出力:');
            console.log(stdout || '(出力なし)');
        } else if (status.id === 4) { // 実行時エラー
            console.log('');
            console.log('✗ 実行時エラー');
            if (stderr) {
                console.log('エラー出力:');
                console.log(stderr);
            }
        } else if (status.id === 5) { // タイムアウト
            console.log('');
            console.log('✗ タイムアウト');
        } else if (status.id === 6) { // コンパイルエラー
            console.log('');
            console.log('✗ コンパイルエラー');
            if (compile_output) {
                console.log('コンパイル出力:');
                console.log(compile_output);
            }
        } else {
            console.log('');
            console.log('その他のステータス:', status.description);
            if (stderr) {
                console.log('エラー出力:');
                console.log(stderr);
            }
            if (stdout) {
                console.log('標準出力:');
                console.log(stdout);
            }
        }
        
        if (apiMessage) {
            console.log('');
            console.log('APIメッセージ:', apiMessage);
        }
    })
    .catch(error => {
        console.error('✗ リクエストエラーが発生しました');
        if (error.response) {
            console.error('ステータスコード:', error.response.status);
            console.error('エラーレスポンス:', error.response.data);
        } else if (error.request) {
            console.error('リクエストは送信されましたが、レスポンスがありません');
            console.error('エラー:', error.message);
        } else {
            console.error('エラー:', error.message);
        }
    });

