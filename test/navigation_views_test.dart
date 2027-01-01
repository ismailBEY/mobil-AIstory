import 'package:dio/dio.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:ing_hikaye_flutter/src/core/api_client.dart';
import 'package:ing_hikaye_flutter/src/screens/learning_screens.dart';

void main() {
  testWidgets('library detail opens reader and returns to library', (
    tester,
  ) async {
    final client = ApiClient(const FlutterSecureStorage());
    client.dio.interceptors.clear();
    final story = <String, dynamic>{
      'id': 12,
      'topic': 'Lost cat',
      'level': 'A2',
      'source_text': 'The cat ran.',
      'translated_text': 'Kedi koştu.',
      'is_shared': 0,
    };
    client.dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          final data = options.path == 'stories' ? [story] : story;
          handler.resolve(
            Response<dynamic>(
              requestOptions: options,
              statusCode: 200,
              data: data,
            ),
          );
        },
      ),
    );
    final router = GoRouter(
      initialLocation: '/library',
      routes: [
        GoRoute(path: '/library', builder: (_, _) => const LibraryScreen()),
        GoRoute(
          path: '/library/:id',
          builder: (_, state) => StoryDetailScreen(
            storyId: state.pathParameters['id']!,
            story: story,
          ),
        ),
        GoRoute(
          path: '/stories/:id/read',
          builder: (_, state) => StoryReaderScreen(
            storyId: state.pathParameters['id']!,
            story: story,
          ),
        ),
      ],
    );
    addTearDown(router.dispose);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [apiClientProvider.overrideWithValue(client)],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Lost cat'));
    await tester.pumpAndSettle();
    expect(find.text('Hikâyeyi oku'), findsOneWidget);
    await tester.tap(find.text('Hikâyeyi oku'));
    await tester.pumpAndSettle();
    expect(find.text('Kedi koştu.'), findsOneWidget);
    expect(find.text('The cat ran.'), findsOneWidget);
    router.pop();
    await tester.pumpAndSettle();
    expect(find.text('Hikâyeyi oku'), findsOneWidget);
    router.pop();
    await tester.pumpAndSettle();
    expect(find.text('Kitaplığım'), findsOneWidget);
  });

  testWidgets('quiz sends selected option and opens the result', (
    tester,
  ) async {
    final requests = <RequestOptions>[];
    final client = ApiClient(const FlutterSecureStorage());
    client.dio.interceptors.clear();
    client.dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          requests.add(options);
          final data = options.path.endsWith('/questions')
              ? [
                  {
                    'id': 31,
                    'question': 'Kedi nereye gitti?',
                    'options': [
                      {'id': 41, 'label': 'Eve'},
                      {'id': 42, 'label': 'Okula'},
                    ],
                  },
                ]
              : {
                  'attemptId': 9,
                  'score': 1,
                  'total': 1,
                  'percent': 100,
                  'xpEarned': 20,
                };
          handler.resolve(
            Response<dynamic>(
              requestOptions: options,
              statusCode: 200,
              data: data,
            ),
          );
        },
      ),
    );
    final router = GoRouter(
      initialLocation: '/quiz',
      routes: [
        GoRoute(
          path: '/quiz',
          builder: (_, _) => const StoryQuizScreen(storyId: '12'),
        ),
        GoRoute(
          path: '/stories/12/result',
          builder: (_, state) => QuizResultScreen(
            storyId: '12',
            result: state.extra! as Map<String, dynamic>,
          ),
        ),
      ],
    );
    addTearDown(router.dispose);
    await tester.pumpWidget(
      ProviderScope(
        overrides: [apiClientProvider.overrideWithValue(client)],
        child: MaterialApp.router(routerConfig: router),
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Eve'));
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Testi tamamla'));
    await tester.tap(find.text('Testi tamamla'));
    await tester.pumpAndSettle();
    expect(find.text('1 / 1'), findsOneWidget);
    expect(requests.where((r) => r.method == 'POST').single.data, {
      'answers': [
        {'questionId': 31, 'optionId': 41},
      ],
    });
  });
}
