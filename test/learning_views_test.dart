import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ing_hikaye_flutter/src/core/api_client.dart';
import 'package:ing_hikaye_flutter/src/screens/account_screens.dart';
import 'package:ing_hikaye_flutter/src/screens/learning_screens.dart';

Widget testView(
  Widget screen,
  Map<String, dynamic> responses, {
  List<RequestOptions>? requests,
}) {
  final client = ApiClient(const FlutterSecureStorage());
  client.dio.interceptors.clear();
  client.dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        requests?.add(options);
        final path = options.path;
        if (!responses.containsKey(path)) {
          handler.reject(
            DioException(
              requestOptions: options,
              type: DioExceptionType.connectionError,
            ),
          );
          return;
        }
        handler.resolve(
          Response<dynamic>(
            requestOptions: options,
            statusCode: 200,
            data: responses[path],
          ),
        );
      },
    ),
  );
  return ProviderScope(
    overrides: [apiClientProvider.overrideWithValue(client)],
    child: MaterialApp(home: screen),
  );
}

void main() {
  testWidgets('story generator rejects an empty topic', (tester) async {
    await tester.pumpWidget(testView(const StoryGeneratorScreen(), {}));
    await tester.tap(find.text('Hikâye oluştur'));
    await tester.pump();
    expect(find.text('Bir konu gir.'), findsOneWidget);
    expect(find.text('A1'), findsOneWidget);
  });

  testWidgets('sharing updates the detail after a successful response', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(
        StoryDetailScreen(
          storyId: '12',
          story: {'id': 12, 'topic': 'Lost cat', 'is_shared': 0},
        ),
        {
          'stories/12/share': {'isShared': true},
        },
        requests: requests,
      ),
    );
    await tester.tap(find.text('Toplulukla paylaş'));
    await tester.pumpAndSettle();
    expect(find.text('Paylaşımı durdur'), findsOneWidget);
    expect(requests.single.method, 'PATCH');
    expect(requests.single.data, {'isShared': true});
  });

  testWidgets('delete cancellation does not send a request', (tester) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(
        StoryDetailScreen(
          storyId: '12',
          story: const {'id': 12, 'topic': 'Lost cat', 'is_shared': 0},
        ),
        {},
        requests: requests,
      ),
    );
    await tester.tap(find.text('Hikâyeyi sil'));
    await tester.pumpAndSettle();
    expect(find.text('Hikâye silinsin mi?'), findsOneWidget);
    await tester.tap(find.text('Vazgeç'));
    await tester.pumpAndSettle();
    expect(requests, isEmpty);
    expect(find.text('Lost cat'), findsOneWidget);
  });

  testWidgets('marking a notification read updates the row', (tester) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const NotificationsScreen(), {
        'user/notifications': [
          {
            'id': 5,
            'type': 'quiz_completed',
            'payload_json': '{}',
            'read_at': null,
          },
        ],
        'user/notifications/5/read': {'id': 5, 'read': true},
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Okundu'));
    await tester.pumpAndSettle();
    expect(find.text('Anlama testi tamamlandı.'), findsOneWidget);
    expect(find.text('Okundu'), findsNothing);
    expect(requests.last.method, 'PATCH');
  });

  testWidgets('library shows an empty state', (tester) async {
    await tester.pumpWidget(testView(const LibraryScreen(), {'stories': []}));
    await tester.pumpAndSettle();
    expect(find.text('Kitaplığın boş'), findsOneWidget);
    expect(find.text('Hikâye oluştur'), findsOneWidget);
  });

  testWidgets('library search filters by topic and level', (tester) async {
    await tester.pumpWidget(
      testView(const LibrarySearchScreen(), {
        'stories': [
          {'id': 1, 'topic': 'Lost cat', 'level': 'A2'},
          {'id': 2, 'topic': 'Cat adventure', 'level': 'B1'},
          {'id': 3, 'topic': 'A boat', 'level': 'A2'},
        ],
      }),
    );
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'cat');
    await tester.pump();
    expect(find.text('Lost cat'), findsOneWidget);
    expect(find.text('Cat adventure'), findsOneWidget);
    expect(find.text('A boat'), findsNothing);
    await tester.tap(find.byType(DropdownButtonFormField<String>));
    await tester.pumpAndSettle();
    await tester.tap(find.text('A2').last);
    await tester.pumpAndSettle();
    expect(find.text('Lost cat'), findsOneWidget);
    expect(find.text('Cat adventure'), findsNothing);
  });

  testWidgets('explore shows empty and connection error states', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(const ExploreScreen(), {'stories/explore': []}),
    );
    await tester.pumpAndSettle();
    expect(find.text('Henüz paylaşılan hikâye yok'), findsOneWidget);
    await tester.pumpWidget(
      testView(const ExploreScreen(key: ValueKey('error')), {}),
    );
    await tester.pumpAndSettle();
    expect(find.text('Tekrar dene'), findsOneWidget);
    expect(
      find.text('Sunucuya ulaşılamadı. Backend bağlantısını kontrol edin.'),
      findsOneWidget,
    );
  });

  testWidgets('quiz requires an answer before submission', (tester) async {
    final requests = <RequestOptions>[];
    await tester.pumpWidget(
      testView(const StoryQuizScreen(storyId: '12'), {
        'stories/12/questions': [
          {
            'id': 31,
            'question': 'Kedi neredeydi?',
            'options': [
              {'id': 41, 'label': 'Parkta'},
              {'id': 42, 'label': 'Evde'},
            ],
          },
        ],
      }, requests: requests),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Testi tamamla'));
    await tester.pump();
    expect(find.text('Devam etmeden önce her soruyu yanıtla.'), findsOneWidget);
    expect(requests.where((r) => r.method == 'POST'), isEmpty);
    expect(find.text('Parkta'), findsOneWidget);
  });

  testWidgets('report uses created-story count and recent results', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(const ActivityReportScreen(), {
        'user/report': {
          'storiesThisWeek': 2,
          'quizzesThisWeek': 1,
          'xp': 120,
          'streak': 2,
        },
        'user/quiz-attempts': [
          {
            'topic': 'Lost cat',
            'score': 2,
            'total_questions': 3,
            'completed_at': '2026-12-09',
          },
        ],
      }),
    );
    await tester.pumpAndSettle();
    expect(find.text('Bu hafta oluşturulan hikâye'), findsOneWidget);
    expect(find.text('2/3'), findsOneWidget);
    expect(find.text('Lost cat'), findsOneWidget);
    expect(find.text('120'), findsOneWidget);
  });

  testWidgets('notifications show empty state and type fallback', (
    tester,
  ) async {
    await tester.pumpWidget(
      testView(const NotificationsScreen(), {'user/notifications': []}),
    );
    await tester.pumpAndSettle();
    expect(find.text('Yeni bildirimin yok'), findsOneWidget);
    await tester.pumpWidget(
      testView(const NotificationsScreen(key: ValueKey('data')), {
        'user/notifications': [
          {
            'id': 1,
            'type': 'story_generated',
            'payload_json': 'invalid',
            'read_at': null,
          },
        ],
      }),
    );
    await tester.pumpAndSettle();
    expect(find.text('Yeni hikâyen hazır.'), findsOneWidget);
    expect(find.text('Okundu'), findsOneWidget);
  });
}
